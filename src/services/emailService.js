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
// ORDER CONFIRMATION EMAIL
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
        <h2>Chula Essence Order Confirmation</h2>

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
              <th style="text-align: left; padding: 10px; border-bottom: 2px solid #333;">
                Product
              </th>

              <th style="text-align: left; padding: 10px; border-bottom: 2px solid #333;">
                Qty
              </th>

              <th style="text-align: left; padding: 10px; border-bottom: 2px solid #333;">
                Price
              </th>

              <th style="text-align: left; padding: 10px; border-bottom: 2px solid #333;">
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

  return transporter.sendMail(mailOptions);
};

// ============================================
// BOOKING CONFIRMED EMAIL
// ============================================

exports.sendBookingConfirmedEmail = async ({
  customerName,
  customerEmail,
  booking,
}) => {
  const servicesText = booking.services
    .map((service) => service.name)
    .join(", ");

  const servicesHtml = booking.services
    .map((service) => `<li>${service.name}</li>`)
    .join("");

  const mailOptions = {
    from: process.env.MAIL_FROM,
    to: customerEmail,
    subject: "Chula Essence Booking Confirmed",

    text: `
Hello ${customerName},

Your Chula Essence booking has been confirmed.

Services:
${servicesText}

Date:
${new Date(booking.appointmentDate).toLocaleDateString()}

Time:
${booking.startTime} - ${booking.endTime}

Service Type:
${booking.serviceType}

Location:
${booking.serviceLocation.address}
${booking.serviceLocation.city}, ${booking.serviceLocation.state}

${booking.serviceLocation.landmark || ""}

${booking.adminNotes || ""}

Thank you for choosing Chula Essence.
    `.trim(),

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
        <h2>Booking Confirmed</h2>

        <p>Hello ${customerName},</p>

        <p>
          Your Chula Essence booking has been confirmed.
        </p>

        <h3>Booking Details</h3>

        <p>
          <strong>Services:</strong>
        </p>

        <ul>
          ${servicesHtml}
        </ul>

        <p>
          <strong>Date:</strong>
          ${new Date(
            booking.appointmentDate
          ).toLocaleDateString()}
        </p>

        <p>
          <strong>Time:</strong>
          ${booking.startTime} - ${booking.endTime}
        </p>

        <p>
          <strong>Service Type:</strong>
          ${booking.serviceType}
        </p>

        <h3>Service Location</h3>

        <p>
          ${booking.serviceLocation.address}<br />
          ${booking.serviceLocation.city},
          ${booking.serviceLocation.state}
        </p>

        ${
          booking.serviceLocation.landmark
            ? `<p><strong>Landmark:</strong> ${booking.serviceLocation.landmark}</p>`
            : ""
        }

        ${
          booking.additionalDetails
            ? `<p><strong>Additional Details:</strong> ${booking.additionalDetails}</p>`
            : ""
        }

        ${
          booking.adminNotes
            ? `<p><strong>Admin Note:</strong> ${booking.adminNotes}</p>`
            : ""
        }

        <p style="margin-top: 30px;">
          Thank you for choosing Chula Essence.
        </p>
      </div>
    `,
  };

  return transporter.sendMail(mailOptions);
};

// ============================================
// BOOKING RESCHEDULED EMAIL
// ============================================

exports.sendBookingRescheduledEmail = async ({
  customerName,
  customerEmail,
  booking,
}) => {
  const servicesText = booking.services
    .map((service) => service.name)
    .join(", ");

  const previousDate = booking.rescheduledFrom?.date
    ? new Date(
        booking.rescheduledFrom.date
      ).toLocaleDateString()
    : "Previous date unavailable";

  const mailOptions = {
    from: process.env.MAIL_FROM,
    to: customerEmail,
    subject: "Chula Essence Booking Rescheduled",

    text: `
Hello ${customerName},

Your Chula Essence booking has been rescheduled by the Admin.

Services:
${servicesText}

Previous Appointment:
${previousDate}
${booking.rescheduledFrom?.startTime || ""} - ${
      booking.rescheduledFrom?.endTime || ""
    }

New Appointment:
${new Date(
  booking.appointmentDate
).toLocaleDateString()}
${booking.startTime} - ${booking.endTime}

Service Type:
${booking.serviceType}

Location:
${booking.serviceLocation.address}
${booking.serviceLocation.city}, ${booking.serviceLocation.state}

${booking.adminNotes || ""}

Please take note of your new appointment time.

Thank you for choosing Chula Essence.
    `.trim(),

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
        <h2>Booking Rescheduled</h2>

        <p>Hello ${customerName},</p>

        <p>
          Your Chula Essence booking has been rescheduled by the Admin.
        </p>

        <h3>Services</h3>

        <ul>
          ${booking.services
            .map((service) => `<li>${service.name}</li>`)
            .join("")}
        </ul>

        <h3>Previous Appointment</h3>

        <p>
          <strong>Date:</strong>
          ${previousDate}<br />

          <strong>Time:</strong>
          ${booking.rescheduledFrom?.startTime || ""}
          -
          ${booking.rescheduledFrom?.endTime || ""}
        </p>

        <h3>New Appointment</h3>

        <p>
          <strong>Date:</strong>
          ${new Date(
            booking.appointmentDate
          ).toLocaleDateString()}<br />

          <strong>Time:</strong>
          ${booking.startTime} - ${booking.endTime}
        </p>

        <p>
          <strong>Service Type:</strong>
          ${booking.serviceType}
        </p>

        <h3>Service Location</h3>

        <p>
          ${booking.serviceLocation.address}<br />
          ${booking.serviceLocation.city},
          ${booking.serviceLocation.state}
        </p>

        ${
          booking.adminNotes
            ? `<p><strong>Admin Note:</strong> ${booking.adminNotes}</p>`
            : ""
        }

        <p style="margin-top: 30px;">
          Please take note of your new appointment time.
        </p>

        <p>
          Thank you for choosing Chula Essence.
        </p>
      </div>
    `,
  };

  return transporter.sendMail(mailOptions);
};

// ============================================
// BOOKING CANCELLED EMAIL
// ============================================

exports.sendBookingCancelledEmail = async ({
  customerName,
  customerEmail,
  booking,
}) => {
  const servicesText = booking.services
    .map((service) => service.name)
    .join(", ");

  const cancellationReason =
    booking.cancellationReason ||
    "No cancellation reason was provided.";

  const mailOptions = {
    from: process.env.MAIL_FROM,
    to: customerEmail,
    subject: "Chula Essence Booking Cancelled",

    text: `
Hello ${customerName},

Your Chula Essence booking has been cancelled.

Services:
${servicesText}

Appointment:
${new Date(
  booking.appointmentDate
).toLocaleDateString()}

Time:
${booking.startTime} - ${booking.endTime}

Service Type:
${booking.serviceType}

Cancellation Reason:
${cancellationReason}

${booking.adminNotes || ""}

If you need further clarification, please contact Chula Essence.

Thank you.
    `.trim(),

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
        <h2>Booking Cancelled</h2>

        <p>Hello ${customerName},</p>

        <p>
          Your Chula Essence booking has been cancelled.
        </p>

        <h3>Booking Details</h3>

        <p>
          <strong>Services:</strong>
        </p>

        <ul>
          ${booking.services
            .map((service) => `<li>${service.name}</li>`)
            .join("")}
        </ul>

        <p>
          <strong>Date:</strong>
          ${new Date(
            booking.appointmentDate
          ).toLocaleDateString()}
        </p>

        <p>
          <strong>Time:</strong>
          ${booking.startTime} - ${booking.endTime}
        </p>

        <p>
          <strong>Service Type:</strong>
          ${booking.serviceType}
        </p>

        <h3>Cancellation Reason</h3>

        <p>
          ${cancellationReason}
        </p>

        ${
          booking.adminNotes
            ? `<p><strong>Admin Note:</strong> ${booking.adminNotes}</p>`
            : ""
        }

        <p style="margin-top: 30px;">
          If you need further clarification, please contact
          Chula Essence.
        </p>

        <p>
          Thank you.
        </p>
      </div>
    `,
  };

  return transporter.sendMail(mailOptions);
};