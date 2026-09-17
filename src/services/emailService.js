const nodemailer = require("nodemailer");

// ============================================
// GMAIL SMTP TRANSPORTER
// ============================================

const transporter = nodemailer.createTransport({
  host: process.env.SMTP_HOST,
  port: Number(process.env.SMTP_PORT),
  secure: process.env.SMTP_SECURE === "true",
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});

// ============================================
// SEND ORDER CONFIRMATION EMAIL
// ============================================

exports.sendOrderConfirmationEmail = async ({
  customerName,
  customerEmail,
  order,
}) => {
  const itemsHtml = order.items
    .map(
      (item) => `
        <tr>
          <td style="padding: 10px; border-bottom: 1px solid #ddd;">
            ${item.productName}
          </td>

          <td style="padding: 10px; border-bottom: 1px solid #ddd;">
            ${item.quantity}
          </td>

          <td style="padding: 10px; border-bottom: 1px solid #ddd;">
            ₦${Number(item.price).toLocaleString()}
          </td>

          <td style="padding: 10px; border-bottom: 1px solid #ddd;">
            ₦${Number(item.subtotal).toLocaleString()}
          </td>
        </tr>
      `
    )
    .join("");

  const landmarkHtml = order.delivery.landmark
    ? `
      <p>
        <strong>Landmark:</strong>
        ${order.delivery.landmark}
      </p>
    `
    : "";

  const additionalInfoHtml = order.delivery.additionalInfo
    ? `
      <p>
        <strong>Additional Information:</strong>
        ${order.delivery.additionalInfo}
      </p>
    `
    : "";

  const mailOptions = {
    from: process.env.MAIL_FROM,
    to: customerEmail,
    subject: `Chula Essence Order Confirmation - ${order._id}`,

    // Plain-text version
    text: `
Hello ${customerName},

Thank you for shopping with Chula Essence.

Your order has been successfully confirmed.

Order ID: ${order._id}

Items:
${order.items
  .map(
    (item) =>
      `${item.productName} - Quantity: ${item.quantity} - ₦${Number(
        item.subtotal
      ).toLocaleString()}`
  )
  .join("\n")}

Subtotal: ₦${Number(order.subtotal).toLocaleString()}
Delivery Fee: ₦${Number(order.deliveryFee).toLocaleString()}
Total: ₦${Number(order.totalAmount).toLocaleString()}

Delivery Address:
${order.delivery.fullname}
${order.delivery.address}
${order.delivery.city}, ${order.delivery.state}
${order.delivery.landmark || ""}

Thank you for choosing Chula Essence.
    `.trim(),

    // HTML version
    html: `
      <div
        style="
          font-family: Arial, sans-serif;
          max-width: 650px;
          margin: 0 auto;
          padding: 20px;
          color: #333;
        "
      >
        <h2 style="margin-bottom: 10px;">
          Chula Essence Order Confirmation
        </h2>

        <p>Hello ${customerName},</p>

        <p>
          Thank you for shopping with Chula Essence.
          Your payment has been verified and your order has been
          successfully confirmed.
        </p>

        <p>
          <strong>Order ID:</strong> ${order._id}
        </p>

        <h3>Order Items</h3>

        <table
          style="
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 20px;
          "
        >
          <thead>
            <tr>
              <th
                style="
                  text-align: left;
                  padding: 10px;
                  border-bottom: 2px solid #333;
                "
              >
                Product
              </th>

              <th
                style="
                  text-align: left;
                  padding: 10px;
                  border-bottom: 2px solid #333;
                "
              >
                Qty
              </th>

              <th
                style="
                  text-align: left;
                  padding: 10px;
                  border-bottom: 2px solid #333;
                "
              >
                Price
              </th>

              <th
                style="
                  text-align: left;
                  padding: 10px;
                  border-bottom: 2px solid #333;
                "
              >
                Subtotal
              </th>
            </tr>
          </thead>

          <tbody>
            ${itemsHtml}
          </tbody>
        </table>

        <p>
          <strong>Subtotal:</strong>
          ₦${Number(order.subtotal).toLocaleString()}
        </p>

        <p>
          <strong>Delivery Fee:</strong>
          ₦${Number(order.deliveryFee).toLocaleString()}
        </p>

        <p style="font-size: 18px;">
          <strong>Total:</strong>
          ₦${Number(order.totalAmount).toLocaleString()}
        </p>

        <hr />

        <h3>Delivery Details</h3>

        <p>
          <strong>Name:</strong>
          ${order.delivery.fullname}
        </p>

        <p>
          <strong>Phone:</strong>
          ${order.delivery.phoneNumber}
        </p>

        <p>
          <strong>Address:</strong>
          ${order.delivery.address}
        </p>

        <p>
          <strong>City:</strong>
          ${order.delivery.city}
        </p>

        <p>
          <strong>State:</strong>
          ${order.delivery.state}
        </p>

        ${landmarkHtml}

        ${additionalInfoHtml}

        <p style="margin-top: 30px;">
          Thank you for choosing Chula Essence.
        </p>
      </div>
    `,
  };

  const info = await transporter.sendMail(mailOptions);

  return info;
};