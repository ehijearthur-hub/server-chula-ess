const axios = require("axios");
const mongoose = require("mongoose");

const Payment = require("../models/Payment");
const Order = require("../models/Order");
const Product = require("../models/Product");
const Cart = require("../models/Cart");
const User = require("../models/User");

const emailService = require("./emailService");

const PAYSTACK_BASE_URL = "https://api.paystack.co";

// ============================================
// INITIALIZE PAYMENT
// ============================================
exports.initializePayment = async ({
  customerId,
  email,
  amountInNaira,
  checkoutData,
}) => {
  // Convert Naira to Kobo
  const amountInKobo = Math.round(amountInNaira * 100);

  // Generate a unique reference
  const reference = `CHULA_${Date.now()}_${Math.floor(
    Math.random() * 1000000
  )}`;

  // Initialize transaction with Paystack
  const response = await axios.post(
    `${PAYSTACK_BASE_URL}/transaction/initialize`,
    {
      email,
      amount: amountInKobo,
      reference,
      currency: "NGN",

      metadata: {
        customerId: customerId.toString(),
        items: checkoutData.items,
        delivery: checkoutData.delivery,
        subtotal: checkoutData.subtotal,
        deliveryFee: checkoutData.deliveryFee,
        totalAmount: checkoutData.totalAmount,
      },
    },
    {
      headers: {
        Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
        "Content-Type": "application/json",
      },
    }
  );

  const paystackData = response.data.data;

  // Create Pending Payment record
  const payment = await Payment.create({
    customer: customerId,
    reference,
    amount: amountInKobo,
    currency: "NGN",
    accessCode: paystackData.access_code,
    authorizationUrl: paystackData.authorization_url,
    status: "Pending",
    gatewayResponse: response.data,
  });

  return {
    paymentId: payment._id,
    reference: payment.reference,
    amount: amountInNaira,
    currency: "NGN",
    accessCode: payment.accessCode,
    authorizationUrl: payment.authorizationUrl,
  };
};

// ============================================
// VERIFY PAYMENT
// ============================================
exports.verifyPayment = async ({
  reference,
  customerId,
}) => {
  // 1. Find the payment
  const payment = await Payment.findOne({
    reference,
    customer: customerId,
  });

  if (!payment) {
    throw new Error("Payment not found");
  }

  // 2. Idempotency protection
  // If payment has already been verified and linked
  // to an order, do not create another order.
  if (payment.status === "Paid" && payment.order) {
    const existingOrder = await Order.findById(payment.order);

    return {
      payment,
      order: existingOrder,
      message: "Payment already verified",
    };
  }

  // 3. Verify transaction with Paystack
  const response = await axios.get(
    `${PAYSTACK_BASE_URL}/transaction/verify/${reference}`,
    {
      headers: {
        Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
      },
    }
  );

  const paystackData = response.data?.data;

  // 4. Make sure Paystack says the payment was successful
  if (
    !response.data?.status ||
    !paystackData ||
    paystackData.status !== "success"
  ) {
    payment.status = "Failed";
    payment.gatewayResponse = response.data;

    await payment.save();

    throw new Error("Payment verification failed");
  }

  // 5. Confirm the amount paid matches
  if (paystackData.amount !== payment.amount) {
    throw new Error(
      "Payment amount does not match the expected amount"
    );
  }

  // 6. Get checkout information from Paystack metadata
  const metadata = paystackData.metadata || {};

  const items = metadata.items || [];
  const delivery = metadata.delivery || {};

  if (!items.length || !delivery.address) {
    throw new Error(
      "Invalid payment metadata. Cannot create order."
    );
  }

  // ============================================
  // START MONGODB TRANSACTION
  // ============================================

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    // ============================================
    // 7. ATOMIC STOCK REDUCTION
    // ============================================

    for (const item of items) {
      const updatedProduct =
        await Product.findOneAndUpdate(
          {
            _id: item.product,
            stock: { $gte: item.quantity },
            isAvailable: true,
            is_deleted: false,
          },
          {
            $inc: {
              stock: -item.quantity,
            },
          },
          {
            new: true,
            session,
          }
        );

      if (!updatedProduct) {
        throw new Error(
          `Insufficient stock for "${item.productName}". Payment will need manual review.`
        );
      }
    }

    // ============================================
    // 8. CALCULATE TOTALS
    // ============================================

    const subtotal = items.reduce(
      (sum, item) => sum + item.subtotal,
      0
    );

    const deliveryFee = metadata.deliveryFee || 0;
    const totalAmount = subtotal + deliveryFee;

    // ============================================
    // 9. CREATE ORDER
    // ============================================

    const [order] = await Order.create(
      [
        {
          customer: customerId,
          items,
          subtotal,
          deliveryFee,
          totalAmount,
          delivery,
          payment: payment._id,
          paymentReference: reference,
          paymentStatus: "Paid",
          status: "Paid",
        },
      ],
      {
        session,
      }
    );

    // ============================================
    // 10. UPDATE PAYMENT
    // ============================================

    payment.status = "Paid";
    payment.order = order._id;

    payment.paidAt = new Date(
      paystackData.paid_at || Date.now()
    );

    payment.channel = paystackData.channel || null;
    payment.gatewayResponse = response.data;

    await payment.save({
      session,
    });

    // ============================================
    // 11. CLEAR CUSTOMER CART
    // ============================================

    await Cart.findOneAndUpdate(
      {
        customer: customerId,
      },
      {
        $set: {
          items: [],
        },
      },
      {
        session,
      }
    );

    // ============================================
    // 12. COMMIT TRANSACTION
    // ============================================

    await session.commitTransaction();
    session.endSession();

    // ============================================
    // 13. SEND ORDER CONFIRMATION EMAIL
    // ============================================

    try {
      const customer =
        await User.findById(customerId).select(
          "fullname email"
        );

      if (customer && customer.email) {
        await emailService.sendOrderConfirmationEmail({
          customerName: customer.fullname,
          customerEmail: customer.email,
          order,
        });
      } else {
        console.error(
          "Order confirmation email skipped: customer email not found"
        );
      }
    } catch (emailError) {
      // The order/payment has already succeeded.
      // An email failure must not undo the transaction.
      console.error(
        "Order confirmation email failed:",
        emailError
      );
    }

    // ============================================
    // 14. RETURN RESULT
    // ============================================

    return {
      payment,
      order,
      message:
        "Payment verified and order created successfully",
    };
  } catch (error) {
    // ============================================
    // ROLLBACK TRANSACTION
    // ============================================

    await session.abortTransaction();
    session.endSession();

    throw error;
  }
};

// ============================================
// GET PAYMENT BY REFERENCE
// ============================================
exports.getPaymentByReference = async (
  reference,
  customerId
) => {
  const payment = await Payment.findOne({
    reference,
    customer: customerId,
  }).populate("order");

  if (!payment) {
    throw new Error("Payment not found");
  }

  return payment;
};

// ============================================
// ADMIN: GET ALL PAYMENTS
// ============================================

exports.getAllPayments = async () => {
  const payments = await Payment.find()
    .populate(
      "customer",
      "fullname email phoneNumber"
    )
    .populate(
      "order",
      "items subtotal deliveryFee totalAmount paymentReference paymentStatus status createdAt"
    )
    .sort({ createdAt: -1 });

  return payments;
};

// ============================================
// ADMIN: GET SINGLE PAYMENT
// ============================================

exports.getPaymentById = async (id) => {
  if (!mongoose.isValidObjectId(id)) {
    throw new Error("Invalid payment ID");
  }

  const payment = await Payment.findById(id)
    .populate(
      "customer",
      "fullname email phoneNumber"
    )
    .populate(
      "order",
      "items subtotal deliveryFee totalAmount paymentReference paymentStatus status createdAt"
    );

  if (!payment) {
    throw new Error("Payment not found");
  }

  return payment;
};