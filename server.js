import express from "express";
import mongoose, { model, Schema } from "mongoose";
import dotenv from "dotenv";
import cors from "cors";
import { v2 as cloudinary } from "cloudinary";
import multer from "multer";
import { memoryStorage } from "multer";
import fs from "fs/promises";
import fetch from "node-fetch";
import nodemailer from "nodemailer";

dotenv.config();
const PORT = process.env.PORT || 3001;
const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());

app.use(function (req, res, next) {
  res.header("Access-Control-Allow-Origin", "*");
  res.header(
    "Access-Control-Allow-Methods",
    "GET, POST, OPTIONS, PUT, PATCH, DELETE"
  );
  res.header(
    "Access-Control-Allow-Headers",
    "x-access-token, Origin, X-Requested-With, Content-Type, Accept"
  );
  next();
});

try {
  mongoose
    .connect(process.env.MONGODB_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    })
    .then(() => console.log("DB Connected"))
    .catch((err) => console.log("Error in url: ", err));
} catch (error) {
  console.log("DB not Connected");
}

const AdminSchema = Schema(
  {
    AdminUsername: {
      type: String,
    },
    AdminPassword: {
      type: String,
    },
  },
  { versionKey: false },
  { strict: false }
);

const CustomerSchema = Schema(
  {
    FirstName: {
      type: String,
      required: true,
    },
    LastName: {
      type: String,
      required: true,
    },
    Email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    Mobile: {
      type: Number,
      required: true,
      unique: true,
    },
    Gender: {
      type: String,
    },
    Address: {
      type: String,
    },
    City: {
      type: String,
    },
    State: {
      type: String,
    },
    PinCode: {
      type: String,
    },
    ReferenceID: {
      type: String,
    },
    ReferenceBy: {
      type: String,
    },
    Password: {
      type: String,
      required: true,
    },
    Balance: {
      type: Number,
      default: 0,
    },
  },
  { versionKey: false },
  { strict: false }
);



const CategorySchema = new Schema(
  {
    CategoryName: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      default: "",
    },
    image: {
      type: String,
      default: "",
    },
  },
  { versionKey: false }
);
const Category = new model("Category", CategorySchema);

const SubCategorySchema = new Schema(
  {
    CategoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: Category
    },
    SubCategoryName: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      default: "",
    },
    image: {
      type: String,
      default: "",
    },
  },
  { versionKey: false }
);
const SubCategory = new model("SubCategory", SubCategorySchema);
const ProductSchema = Schema(
  {
    ProductName: {
      type: String,
    },
    ProductMRP: {
      type: Number,
    },
    ProductPrice: {
      type: Number,
    },
    // Weight-based pricing for dry fruits
    ProductPricing: {
      type: Map,
      of: new Schema({
        price: { type: Number, required: true },
        mrp: { type: Number, required: true }
      }, { _id: false }),
      default: {}
    },
    ProductMainImgUrl: {
      type: String,
    },
    ProductShortDesc: {
      type: String,
    },
    ProductLongDesc: {
      type: String,
    },
    ProductCategory: {
      type: mongoose.Schema.Types.ObjectId,
      ref: Category
    },
    ProductSubCategory: {
      type: mongoose.Schema.Types.ObjectId,
      ref: SubCategory
    },
    ProductBrand: {
      type: String,
    },
    ProductColor: {
      type: String,
    },
    ProductSize: {
      type: String,
    },
    ProductQuantity: {
      type: Number,
    },
    ProductDiscount: {
      type: Number,
    },
    ProductGST: {
      type: Number,
    },
    ProductHSN: {
      type: String,
    },
    Status: {
      type: String,
      default: "Accepted",
    },
    created_at: { type: Date, default: Date.now },
    updated_at: { type: Date, default: Date.now },
  },
  { versionKey: false },
  { strict: false }
);

const Products = new model("Products", ProductSchema);

const Admin = new model("Admin", AdminSchema);
const Customer = new model("Customer", CustomerSchema);
const OrderSchema = Schema(
  {
    UserId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: Customer
    },
    Products: [{
      ProductId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: Products
      },
      ProductMainImgUrl: {
        type: String,
      },
      ProductName: {
        type: String,
      },
      ProductPrice: {
        type: Number,
      },
      ProductColor: {
        type: String,
      },
      ProductSize: {
        type: String,
      },
      ProductQuantity: {
        type: Number,
      },
    }],
    TotalAmount: {
      type: Number,
      default: 0,
    },
    Status: {
      type: String,
      default: "Pending",
    },
    created_at: { type: Date, default: Date.now },
    updated_at: { type: Date, default: Date.now },
  },
  { versionKey: false },
  { strict: false }
);

const Orders = new model("Orders", OrderSchema);

cloudinary.config({
  cloud_name: "dh5b8fjsp",
  api_key: "398511288372265",
  api_secret: "etL1OA3kXp8bhGGcGiYHRIOa5Q0",
});

const storage = memoryStorage();
const upload = multer({ storage: storage });

app.post("/Login", (req, res) => {
  try {
    const { Email, Password } = req.body;
    Customer.findOne({ $and: [{ Email }, { Password }] })
      .then((item) => {
        if (item !== null) {
          res.send({
            message: "Login Successfully",
            data: item,
            success: true,
          });
        } else {
          res.send({
            message: "Username or Password Incorrect",
            data: item,
            success: false,
          });
        }
      })
      .catch((err) => {
        res.send({ message: "Username or Password Incorrect" });
      });
  } catch {
    res.send({ message: "Customer Login Failed" });
  }
});

app.get("/getalluser", (req, res) => {
  try {
    Customer.find()
      .then((item) => {
        res.send(item);
      })
      .catch((err) => {
        res.send({ message: "Username or Password Incorrect" });
      });
  } catch {
    res.send({ message: "Customer Login Failed" });
  }
});

function generateReferenceID(firstName, lastName) {
  const randomString = Math.random().toString(36).substring(2, 6).toUpperCase();
  const firstInitial = firstName.charAt(0).toUpperCase();
  const lastInitial = lastName.charAt(0).toUpperCase();
  return `${firstInitial}${lastInitial}-${randomString}`;
}

app.post("/Register", async (req, res) => {
  try {
    const {
      FirstName,
      LastName,
      Email,
      Mobile,
      Gender,
      Address,
      City,
      State,
      PinCode,
      ReferenceBy,
      Password,
    } = req.body;

    // Check if email already exists
    const existingUser = await Customer.findOne({ Email });
    if (existingUser) {
      return res.status(400).send({
        message: "Email already registered. Please use a different email or login.",
        exists: true
      });
    }

    // Check if mobile number already exists (optional)
    const existingMobile = await Customer.findOne({ Mobile });
    if (existingMobile) {
      return res.status(400).send({
        message: "Mobile number already registered. Please use a different number.",
        exists: true
      });
    }

    const ReferenceID = generateReferenceID(FirstName, LastName);
    const customers = new Customer({
      FirstName,
      LastName,
      Email,
      Mobile,
      Gender,
      Address,
      City,
      State,
      PinCode,
      ReferenceID,
      ReferenceBy,
      Password,
    });

    const savedCustomer = await customers.save();
    res.status(201).send({
      message: "User Registered Successfully",
      data: savedCustomer
    });
  } catch (err) {
    console.error("Registration error:", err);
    res.status(500).send({ message: "Registration Failed. Please try again." });
  }
});

app.post("/AdminLogin", (req, res) => {
  try {
    const { AdminUsername, AdminPassword } = req.body;
    Admin.findOne({ $and: [{ AdminUsername }, { AdminPassword }] })
      .then((item) => {
        if (item !== null) {
          res.send({ message: "Admin Login Successfully", data: item });
        } else {
          res.send({ message: "Username or Password Incorrect", data: item });
        }
      })
      .catch((err) => {
        res.send({ message: "Admin Incorrect" });
      });
  } catch {
    res.send({ message: "Admin Login Failed" });
  }
});
app.post(
  "/AddProduct",
  upload.single("ProductMainImgUrl"),
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).send("No file uploaded.");
      }
      const {
        ProductName,
        ProductMRP,
        ProductPrice,
        ProductShortDesc,
        ProductLongDesc,
        ProductCategory,
        ProductSubCategory,
        ProductBrand,
        ProductSize,
        ProductColor,
        ProductQuantity,
        ProductDiscount,
        ProductGST,
        ProductHSN,
      } = req.body;

      const base64String = req.file.buffer.toString("base64");

      const result = await cloudinary.uploader.upload(
        `data:image/png;base64,${base64String}`,
        {
          folder: "Ecommerce",
          public_id: `product_images_${Date.now()}`,
        }
      );

      const ProductMainImgUrl = result.secure_url;

      // Parse ProductPricing if provided
      let productPricing = {};
      if (req.body.ProductPricing) {
        try {
          productPricing = JSON.parse(req.body.ProductPricing);
        } catch (e) {
          console.error("Error parsing ProductPricing:", e);
        }
      }

      const UploadProduct = new Products({
        ProductName,
        ProductMRP,
        ProductPrice,
        ProductMainImgUrl,
        ProductShortDesc,
        ProductLongDesc,
        ProductCategory,
        ProductSubCategory,
        ProductBrand,
        ProductSize,
        ProductColor,
        ProductQuantity,
        ProductDiscount,
        ProductGST,
        ProductHSN,
        ProductPricing: productPricing,
      });

      const savedProduct = await UploadProduct.save();
      res.send({ message: "Product Added", Data: savedProduct });
    } catch (error) {
      console.error(error);
      res.status(500).send("Internal Server Error");
    }
  }
);

app.put(
  "/updateProduct/:id",
  upload.single("ProductMainImgUrl"),
  async (req, res) => {
    try {
      const { id } = req.params;
      const {
        ProductName,
        ProductMRP,
        ProductPrice,
        ProductShortDesc,
        ProductLongDesc,
        ProductCategory,
        ProductSubCategory,
        ProductBrand,
        ProductSize,
        ProductColor,
        ProductQuantity,
        ProductDiscount,
        ProductGST,
        ProductHSN,
      } = req.body;

      // Parse ProductPricing if provided
      let productPricing = {};
      if (req.body.ProductPricing) {
        try {
          productPricing = JSON.parse(req.body.ProductPricing);
        } catch (e) {
          console.error("Error parsing ProductPricing:", e);
        }
      }

      // Prepare update data
      const updateData = {
        ProductName,
        ProductMRP,
        ProductPrice,
        ProductShortDesc,
        ProductLongDesc,
        ProductCategory,
        ProductSubCategory,
        ProductBrand,
        ProductSize,
        ProductColor,
        ProductQuantity,
        ProductDiscount,
        ProductGST,
        ProductHSN,
        ProductPricing: productPricing,
        updated_at: Date.now(),
      };

      // If new image is uploaded, update the image URL
      if (req.file) {
        const base64String = req.file.buffer.toString("base64");
        const result = await cloudinary.uploader.upload(
          `data:image/png;base64,${base64String}`,
          {
            folder: "Ecommerce",
            public_id: `product_images_${Date.now()}`,
          }
        );
        updateData.ProductMainImgUrl = result.secure_url;
      }

      const updatedProduct = await Products.findByIdAndUpdate(
        id,
        updateData,
        { new: true }
      );

      if (!updatedProduct) {
        return res.status(404).send({ message: "Product not found" });
      }

      res.send({ message: "Product Updated Successfully", Data: updatedProduct });
    } catch (error) {
      console.error(error);
      res.status(500).send("Internal Server Error");
    }
  }
);

app.delete("/deleteProduct/:id", (req, res) => {
  const { id } = req.params;
  try {
    Products.deleteOne({ _id: id })
      .then((item) => {
        res.send({ message: "Item Deleted" });
      })
      .catch((err) => {
        res.send({ message: "Error in Deleting" });
      });
  } catch {
    res.send({ message: "Error in Product Delete" });
  }
});

app.delete("/Orders/delete/:id", (req, res) => {
  const { id } = req.params;
  try {
    Orders.deleteOne({ _id: id })
      .then((item) => {
        res.send({ message: "Item Deleted" });
      })
      .catch((err) => {
        res.send({ message: "Error in Deleting" });
      });
  } catch {
    res.send({ message: "Error in Product Delete" });
  }
});

app.get("/getallproduct", (req, res) => {
  try {
    Products.find({ Status: { $eq: "Accepted" } })
      .sort({ created_at: -1 })
      .then((item) => {
        res.send({ data: item });
      })
      .catch((err) => {
        res.send("Can't Find Product");
      });
  } catch {
    res.send("db error");
  }
});
app.get("/getallproductById/:id", (req, res) => {
  try {
    const id = req.params.id;
       let query = { Status: { $eq: "Accepted" } }; 
    
    if (id !== "All") {
      query.ProductCategory = id;
    }
    
    Products.find(query)
      .sort({ created_at: -1 })
      .then((item) => {
        res.send({ data: item });
      })
      .catch((err) => {
        res.status(500).send("Can't Find Product");
      });
  } catch (err) {
    res.status(500).send("DB error");
  }
});
  
app.get("/getproduct/:id", (req, res) => {
  try {
    const { id } = req.params;
    Products.findOne({ _id: id }).populate("ProductSubCategory ProductCategory")
      .then((item) => {
        res.send({ data: item });
      })
      .catch((err) => {
        res.send("Can't Find Product");
      });
  } catch {
    res.send("db error");
  }
});

app.get("/getallproduct/Admin", (req, res) => {
  try {
    Products.find().populate("ProductSubCategory ProductCategory")
      .then((item) => {
        res.send({ data: item });
      })
      .catch((err) => {
        res.send("Can't Find Product");
      });
  } catch {
    res.send("db error");
  }
});
app.post("/sendOTP", async (req, res) => {
  try {
    const { email, otp } = req.body;
    console.log("Sending OTP to email:", email);
    console.log("OTP:", otp);

    // Validate email
    if (!email || !otp) {
      return res.status(400).send({ error: "Email and OTP are required" });
    }

    // Create nodemailer transporter using Brevo SMTP
    const transporter = nodemailer.createTransport({
      host: "smtp-relay.brevo.com",
      port: 587,
      secure: false,
      auth: {
        user: "a10683001@smtp-brevo.com",
        pass: process.env.BREVO_API_KEY,
      },
    });

    // Email content
    const mailOptions = {
      from: process.env.Nodemailer_Username,
      to: email,
      subject: "Your One-Time Password (OTP)",
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
          <h2 style="color: #333;">OTP Verification</h2>
          <p>Your One-Time Password (OTP) is:</p>
          <div style="background-color: #f4f4f4; padding: 20px; text-align: center; margin: 20px 0; border-radius: 5px;">
            <h1 style="color: #8B4513; margin: 0; font-size: 32px; letter-spacing: 5px;">${otp}</h1>
          </div>
          <p>This OTP is valid for a limited time. Please do not share this OTP with anyone.</p>
          <p style="color: #666; font-size: 12px; margin-top: 30px;">- Nut Nutritions</p>
        </div>
      `,
    };

    // Send email
    await transporter.sendMail(mailOptions);
    console.log("OTP email sent successfully to:", email);
    res.send({ message: "OTP sent successfully to email", success: true });
  } catch (error) {
    console.error("Error sending OTP email:", error);
    res.status(500).send({ error: "Failed to send OTP email", details: error.message });
  }
});

app.post("/ProductUpdateStatus", (req, res) => {
  const { id, Statusmsg } = req.body;
  try {
    Products.updateOne({ _id: id }, { Status: Statusmsg })
      .then((item) => {
        res.send({ message: "Update Successfully" });
      })
      .catch((err) => {
        res.send({ message: "Can't Update Product" });
      });
  } catch {
    res.send("db error");
  }
});
app.post("/OrderUpdateStatus", (req, res) => {
  const { id, Statusmsg } = req.body;
  try {
    Orders.updateOne({ _id: id }, { Status: Statusmsg })
      .then((item) => {
        res.send({ message: "Update Successfully" });
      })
      .catch((err) => {
        res.send({ message: "Can't Update Product" });
      });
  } catch {
    res.send("db error");
  }
});
app.post("/UpdateProduct", (req, res) => {
  const { _id } = req.body;
  try {
    Products.updateOne({ _id: _id }, req.body)
      .then((item) => {
        res.send({ message: "Update Successfully" });
      })
      .catch((err) => {
        res.send({ message: "Can't Update Product" });
      });
  } catch {
    res.send("db error");
  }
});

app.get("/", (req, res) => {
  res.send(`GET Request Called`);
});

async function distributeRewards(customerID, purchaseAmount) {
  const customer = await Customer.findById(customerID);
  if (!customer) {
    throw new Error("Customer not found");
  }

  const levels = [
    { percentage: 0.15, level: 1 },
    { percentage: 0.1, level: 2 },
    { percentage: 0.05, level: 3 },
  ];

  let currentCustomer = customer;
  for (let i = 0; i < levels.length; i++) {
    if (!currentCustomer.ReferenceBy) { console.log("customer not have refrreal"); break; }

    const referrer = await Customer.findOne({
      ReferenceID: currentCustomer.ReferenceBy,
    });
    if (referrer) {
      const reward = purchaseAmount * levels[i].percentage;
      referrer.Balance += reward;
      console.log(referrer.Balance);
      await referrer.save();
      currentCustomer = referrer;
    } else {
      break;
    }
  }
}

app.post("/Order/Placed", async (req, res) => {
  try {
    if (!req.body || req.body.length === 0) {
      return res.status(400).send({ message: "No products in order" });
    }

    // Group products by UserId (in case multiple users, though typically one)
    const ordersByUser = {};

    for (const item of req.body) {
      const {
        UserId,
        ProductMainImgUrl,
        ProductName,
        ProductPrice,
        ProductColor,
        ProductSize,
        ProductQuantity,
        _id, // This is the ProductId
      } = item;

      if (!ordersByUser[UserId]) {
        ordersByUser[UserId] = {
          UserId,
          Products: [],
          TotalAmount: 0,
        };
      }

      // Add product to the order
      ordersByUser[UserId].Products.push({
        ProductId: _id,
        ProductMainImgUrl,
        ProductName,
        ProductPrice,
        ProductColor,
        ProductSize,
        ProductQuantity,
      });

      // Calculate total amount
      ordersByUser[UserId].TotalAmount += ProductPrice * ProductQuantity;
    }

    // Create one order per user (typically just one order)
    const createdOrders = [];
    const userEmails = {};

    for (const userId of Object.keys(ordersByUser)) {
      const orderData = ordersByUser[userId];
      
      // Get user email for sending confirmation
      const user = await Customer.findById(userId);
      if (user) {
        userEmails[userId] = user.Email;
      }

      // Create single order with all products
      const Order = new Orders({
        UserId: orderData.UserId,
        Products: orderData.Products,
        TotalAmount: orderData.TotalAmount,
        Status: "Pending",
      });

      const savedOrder = await Order.save();
      createdOrders.push(savedOrder);

      // Distribute rewards for this user's purchase
      await distributeRewards(userId, orderData.TotalAmount);
    }

    // Send confirmation emails
    const transporter = nodemailer.createTransport({
      host: "smtp-relay.brevo.com",
      port: 587,
      secure: false,
      auth: {
        user: "a10683001@smtp-brevo.com",
        pass: process.env.BREVO_API_KEY,
      },
    });

    await Promise.all(
      Object.keys(userEmails).map(async (userId) => {
        const orderData = ordersByUser[userId];
        // Find the order for this specific user
        const userOrder = createdOrders.find(order => order.UserId.toString() === userId);
        const orderId = userOrder?._id || 'N/A';

        // Get customer name
        const customer = await Customer.findById(userId);
        const customerName = customer ? customer.FirstName : 'Valued Customer';

        // Generate product list HTML
        const productsList = orderData.Products.map(product => `
          <tr style="border-bottom: 1px solid #eee;">
            <td style="padding: 15px; text-align: left;">
              <div style="display: flex; align-items: center; gap: 15px;">
                <img src="${product.ProductMainImgUrl}" alt="${product.ProductName}" 
                     style="width: 60px; height: 60px; object-fit: cover; border-radius: 8px; border: 1px solid #ddd;" />
                <div>
                  <p style="margin: 0; font-weight: 600; color: #333; font-size: 14px;">${product.ProductName}</p>
                  ${product.ProductSize ? `<p style="margin: 5px 0 0 0; color: #666; font-size: 12px;">Size: ${product.ProductSize}</p>` : ''}
                  ${product.ProductColor ? `<p style="margin: 5px 0 0 0; color: #666; font-size: 12px;">Color: ${product.ProductColor}</p>` : ''}
                </div>
              </div>
            </td>
            <td style="padding: 15px; text-align: center; color: #666; font-size: 14px;">
              ${product.ProductQuantity}
            </td>
            <td style="padding: 15px; text-align: right; color: #333; font-weight: 600; font-size: 14px;">
              ₹${(product.ProductPrice * product.ProductQuantity).toFixed(2)}
            </td>
          </tr>
        `).join('');

        const mailOptions = {
          from: process.env.Nodemailer_Username,
          to: userEmails[userId],
          subject: "Order Confirmation - Thank You for Your Purchase!",
          html: `
            <!DOCTYPE html>
            <html>
            <head>
              <meta charset="UTF-8">
              <meta name="viewport" content="width=device-width, initial-scale=1.0">
            </head>
            <body style="margin: 0; padding: 0; background-color: #f5f5f5; font-family: Arial, sans-serif;">
              <div style="max-width: 600px; margin: 0 auto; background-color: #ffffff;">
                <!-- Header -->
                <div style="background: linear-gradient(135deg, #8B4513 0%, #6d3610 100%); padding: 30px 20px; text-align: center;">
                  <h1 style="color: #ffffff; margin: 0 0 10px 0; font-size: 32px; font-weight: bold;">Nut Nutritions Dry Fruits</h1>
                  <p style="color: #ffffff; margin: 0 0 20px 0; font-size: 18px; opacity: 0.9;">Hi ${customerName}!</p>
                  <h2 style="color: #ffffff; margin: 0; font-size: 28px; font-weight: bold;">Order Confirmed!</h2>
                  <p style="color: #ffffff; margin: 10px 0 0 0; font-size: 16px; opacity: 0.9;">Thank you for shopping with us</p>
                </div>

                <!-- Order ID Highlight -->
                <div style="background-color: #f4f4f4; padding: 25px 20px; text-align: center; margin: 20px; border-radius: 8px; border: 2px solid #8B4513;">
                  <p style="margin: 0 0 10px 0; color: #666; font-size: 14px; text-transform: uppercase; letter-spacing: 1px;">Order ID</p>
                  <h2 style="color: #8B4513; margin: 0; font-size: 24px; font-weight: bold; letter-spacing: 2px;">${orderId}</h2>
                </div>

                <!-- Order Details -->
                <div style="padding: 0 20px 20px 20px;">
                  <h3 style="color: #333; font-size: 18px; margin: 0 0 20px 0; padding-bottom: 10px; border-bottom: 2px solid #8B4513;">Order Details</h3>
                  
                  <!-- Products Table -->
                  <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
                    <thead>
                      <tr style="background-color: #f9f9f9; border-bottom: 2px solid #ddd;">
                        <th style="padding: 12px; text-align: left; color: #333; font-size: 14px; font-weight: 600;">Product</th>
                        <th style="padding: 12px; text-align: center; color: #333; font-size: 14px; font-weight: 600;">Qty</th>
                        <th style="padding: 12px; text-align: right; color: #333; font-size: 14px; font-weight: 600;">Price</th>
                      </tr>
                    </thead>
                    <tbody>
                      ${productsList}
                    </tbody>
                  </table>

                  <!-- Total Amount -->
                  <div style="background-color: #f9f9f9; padding: 20px; border-radius: 8px; margin-top: 20px;">
                    <div style="display: flex; justify-content: space-between; align-items: center;">
                      <span style="color: #333; font-size: 18px; font-weight: 600;">Total Amount:</span>
                      <span style="color: #8B4513; font-size: 24px; font-weight: bold;">₹${orderData.TotalAmount.toFixed(2)}</span>
                    </div>
                  </div>
                </div>

                <!-- Order Summary -->
                <div style="background-color: #faf8f5; padding: 20px; margin: 20px; border-radius: 8px; border-left: 4px solid #8B4513;">
                  <p style="margin: 0 0 10px 0; color: #333; font-size: 14px;">
                    <strong>Number of Items:</strong> ${orderData.Products.length}
                  </p>
                  <p style="margin: 0; color: #666; font-size: 14px;">
                    Your order is being processed and will be shipped soon. You will receive another email with tracking information once your order ships.
                  </p>
                </div>

                <!-- Footer -->
                <div style="background-color: #f5f5f5; padding: 20px; text-align: center; border-top: 1px solid #ddd;">
                  <p style="margin: 0 0 10px 0; color: #8B4513; font-size: 16px; font-weight: 600;">Nut Nutritions</p>
                  <p style="margin: 0; color: #666; font-size: 12px;">
                    We hope you enjoy your order! If you have any questions, please don't hesitate to contact us.
                  </p>
                </div>
              </div>
            </body>
            </html>
          `,
        };

        await transporter.sendMail(mailOptions);
      })
    );

    res.send({ 
      message: "Order Placed & Email Sent", 
      orderId: createdOrders[0]?._id,
      totalOrders: createdOrders.length 
    });
  } catch (error) {
    console.error("Error placing order:", error);
    res.status(500).send({ message: "Order Failed", error: error.message });
  }
});


app.get("/Orders/List", async (req, res) => {
  try {
    // Execute the query and await the result
    const resp = await Orders.find().populate("UserId Products.ProductId");

    // Check if there is any data
    if (resp && resp.length > 0) {
      res.send({ data: resp });
    } else {
      // If no data is found
      res.send({ message: "No orders found" });
    }
  } catch (error) {
    console.error(error);
    res.status(500).send({ message: "DB error" });
  }
});

app.get("/getuserdata/:id", async (req, res) => {
  try {
    // Execute the query and await the result
    const resp = await Customer.find({ _id: req.params.id });

    // Check if there is any data
    if (resp && resp.length > 0) {
      res.send({ data: resp });
    } else {
      // If no data is found
      res.send({ message: "No orders found" });
    }
  } catch (error) {
    console.error(error);
    res.status(500).send({ message: "DB error" });
  }
});

app.get("/Orders/:id", async (req, res) => {
  try {
    // Execute the query and await the result
    const resp = await Orders.find({ UserId: req.params.id }).populate("Products.ProductId");

    // Check if there is any data
    if (resp && resp.length > 0) {
      res.send({ data: resp });
    } else {
      // If no data is found
      res.send({ message: "No orders found", data: [] });
    }
  } catch (error) {
    console.error(error);
    res.status(500).send({ message: "DB error" });
  }
});

app.get("/getReference/:id", async (req, res) => {
  try {
    // Execute the query and await the result
    const resp = await Customer.find({ ReferenceBy: req.params.id });

    // Check if there is any data
    if (resp && resp.length > 0) {
      res.send({ data: resp });
    } else {
      // If no data is found
      res.send({ message: "No Reference found", data: [] });
    }
  } catch (error) {
    console.error(error);
    res.status(500).send({ message: "DB error" });
  }
});

app.get("/getAddress/:id", (req, res) => {
  try {
    Customer.find({ _id: req.params.id })
      .then((item) => {
        res.send({ data: item });
      })
      .catch((err) => {
        res.send("Can't Find Address");
      });
  } catch {
    res.send("db error");
  }
});


// Read All Categories
app.get("/categories", async (req, res) => {
  try {
    const categories = await Category.find();
    res.status(200).send(categories);
  } catch (error) {
    res.status(500).send(error);
  }
});

// Get Category by ID
app.get("/category/:id", async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return res.status(404).send({ message: "Category not found" });
    }
    res.status(200).send(category);
  } catch (error) {
    res.status(500).send(error);
  }
});

app.get("/mobileCategories", async (req, res) => {
  try {
    // Find all categories
    const categories = await Category.find({});
    if (!categories || categories.length === 0) {
      return res.status(404).json({ message: "No categories found" });
    }

    // For each category, find linked subcategories
    const response = await Promise.all(
      categories.map(async (category) => {
        const subCategories = await SubCategory.find({ CategoryId: category._id });
        return {
          _id: category._id,
          CategoryName: category.CategoryName,
          description: category.description,
          image: category.image,
          SubCategories: subCategories.map((sub) => ({
            _id: sub._id,
            SubCategoryName: sub.SubCategoryName,
            description: sub.description,
            image: sub.image,
          })),
        };
      })
    );

    res.status(200).json({ Categories: response });
  } catch (error) {
    res.status(500).json({ message: "Error retrieving data", error });
  }
});

app.get("/mobileCategories/:id", async (req, res) => {
  try {
    const categoryId = req.params.id;

    // Fetch all products for the given category ID
    const products = await Products.find({ ProductCategory: categoryId });

    if (!products || products.length === 0) {
      return res.status(404).json({ message: "No products found for this category" });
    }

    // Group products by ProductName
    const groupedData = products.reduce((acc, product) => {
      // Check if the product name already exists in the accumulator
      let existingUnit = acc.find((unit) => unit.productName === product.ProductName);

      if (existingUnit) {
        // If the product name exists, push this product as a size variation
        existingUnit.unit.push({
          productSize: product.ProductSize,
          ...product._doc, // Include all details of the product
        });
      } else {
        // If the product name doesn't exist, create a new unit
        acc.push({
          productName: product.ProductName,
          unit: [
            {
              productSize: product.ProductSize,
              ...product._doc,
            },
          ],
        });
      }

      return acc;
    }, []);

    res.status(200).json({ data: groupedData });
  } catch (error) {
    res.status(500).json({ message: "Error retrieving data", error });
  }
});

app.post("/categories", upload.single('image'), async (req, res) => {
  try {
    // Extract fields from the request body
    const { CategoryName, description } = req.body;
          const base64String = req.file.buffer.toString("base64");

      const result = await cloudinary.uploader.upload(
        `data:image/png;base64,${base64String}`,
        {
          folder: "Ecommerce",
          public_id: `product_images_${Date.now()}`,
        }
      );

      const ProductMainImgUrl = result.secure_url;

    // Construct the new category object
    const category = new Category({
      CategoryName,
      description: description || "", // Default value if not provided
      image: ProductMainImgUrl ||  "", // Save image path if file uploaded
    });

    // Save the category to the database
    await category.save();

    res.status(201).send({ message: "Category created successfully!", category });
  } catch (error) {
    res.status(400).send({ error: error.message || "Error creating category" });
  }
});


// Update Category
app.put("/categories/:id", async (req, res) => {
  try {
    const category = await Category.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!category) return res.status(404).send({ message: "Category not found" });
    res.status(200).send(category);
  } catch (error) {
    res.status(400).send(error);
  }
});

// Delete Category
app.delete("/categories/:id", async (req, res) => {
  try {
    const category = await Category.findByIdAndDelete(req.params.id);
    if (!category) return res.status(404).send({ message: "Category not found" });
    res.status(200).send({ message: "Category deleted successfully" });
  } catch (error) {
    res.status(500).send(error);
  }
});

// Create SubCategory
app.post("/subcategories", upload.single('image'), async (req, res) => {
  try {
    const { CategoryId, SubCategoryName, description } = req.body;
          const base64String = req.file.buffer.toString("base64");

      const result = await cloudinary.uploader.upload(
        `data:image/png;base64,${base64String}`,
        {
          folder: "Ecommerce",
          public_id: `product_images_${Date.now()}`,
        }
      );

      const ProductMainImgUrl = result.secure_url;

    // Create a new subcategory object
    console.log(req.file)
    const subCategory = new SubCategory({
      CategoryId,
      SubCategoryName,
      description,
      image: ProductMainImgUrl, // Save the file path if uploaded
    });

    // Save to the database
    await subCategory.save();

    res.status(201).send({ message: "Subcategory created successfully!" });
  } catch (error) {
    res.status(400).send(error);
  }
});

// Read All SubCategories
app.get("/subcategories", async (req, res) => {
  try {
    const subCategories = await SubCategory.find().populate("CategoryId");
    res.status(200).send(subCategories);
  } catch (error) {
    res.status(500).send(error);
  }
});

// Read Single SubCategory by ID
app.get("/subcategories/:id", async (req, res) => {
  try {
    const subCategory = await SubCategory.findById(req.params.id).populate("CategoryId");
    if (!subCategory) return res.status(404).send({ message: "SubCategory not found" });
    res.status(200).send(subCategory);
  } catch (error) {
    res.status(500).send(error);
  }
});

// Update SubCategory
app.put("/subcategories/:id", async (req, res) => {
  try {
    const subCategory = await SubCategory.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!subCategory) return res.status(404).send({ message: "SubCategory not found" });
    res.status(200).send(subCategory);
  } catch (error) {
    res.status(400).send(error);
  }
});

// Delete SubCategory
app.delete("/subcategories/:id", async (req, res) => {
  try {
    const subCategory = await SubCategory.findByIdAndDelete(req.params.id);
    if (!subCategory) return res.status(404).send({ message: "SubCategory not found" });
    res.status(200).send({ message: "SubCategory deleted successfully" });
  } catch (error) {
    res.status(500).send(error);
  }
});

app.listen(PORT, function () {
  console.log(`Backend is running on Port: ${PORT}`);
});
