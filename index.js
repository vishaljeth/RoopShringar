import express from "express";
import mongoose, { model, Schema } from "mongoose";
import dotenv from "dotenv";
import cors from "cors";
import { v2 as cloudinary } from "cloudinary";
import multer from "multer";
import { memoryStorage } from "multer";
import fs from "fs/promises";
import fetch from "node-fetch";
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
      reqired: true,
    },
    Mobile: {
      type: Number,
      reqired: true,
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
      type: String,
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

const OrderSchema = Schema(
  {
    UserId: {
      type: String,
    },
    ProductId: {
      type: String,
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

const CategorySchema = new Schema(
  {
    CategoryName: {
      type: String,
      required: true,
    },
    parent_id: {
      type: String,
      default: "0", 
    },
    description: {
      type: String,
      default: "",
    },
    image: {
      type: String,
      default: "", 
    },
    filter_groups: {
      type: Array,
      default: []
    },
    sub_categories: [
      {
        category_id: {
          type: String,
        },
        name: {
          type: String,
        },
      },
    ],
  },
  { versionKey: false } // Disable __v versioning field
);

const Products = new model("Products", ProductSchema);
const Admin = new model("Admin", AdminSchema);
const Customer = new model("Customer", CustomerSchema);
const Orders = new model("Orders", OrderSchema);
const Category = new model("Category", CategorySchema);

cloudinary.config({
  cloud_name: "dh5b8fjsp",
  api_key: "398511288372265",
  api_secret: "etL1OA3kXp8bhGGcGiYHRIOa5Q0",
});

const storage = memoryStorage();
const upload = multer({ storage: storage });

//delete this
app.get("/data", async (req, res) => {
  const cd = await Customer.find({});
  res.send({ data: cd });
});
app.get("/deletedata", async (req, res) => {
  try {
    await Customer.deleteMany();
    res.send("All Data successfully deleted");
  } catch (err) {
    res.send(err);
  }
});
app.get("/deleteorders", async (req, res) => {
  try {
    await Orders.deleteMany();
    res.send("All Data successfully deleted");
  } catch (err) {
    res.send(err);
  }
});
//delete above code before live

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

app.post("/Register", (req, res) => {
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
      ReferenceBy,
      Password,
    } = req.body;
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
      ReferenceID,
      ReferenceBy,
      Password,
    });
    customers
      .save()
      .then((item) => {
        res.send({ message: "User Registered", data: item });
      })
      .catch((err) => {
        res.send({ message: "Try Again" });
      });
  } catch {
    res.send({ message: "Register Failed" });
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
        ProductBrand,
        ProductSize,
        ProductColor,
        ProductQuantity,
        ProductDiscount,
        ProductGST,
        ProductHSN,
      } = req.body;

      // Convert the buffer to a base64-encoded string
      const base64String = req.file.buffer.toString("base64");

      // Upload the image to Cloudinary
      const result = await cloudinary.uploader.upload(
        `data:image/png;base64,${base64String}`,
        {
          folder: "Ecommerce", // Optional: set a folder in Cloudinary
          public_id: `product_images_${Date.now()}`, // Optional: set a unique identifier for the image
        }
      );

      const ProductMainImgUrl = result.secure_url;

      const UploadProduct = new Products({
        ProductName,
        ProductMRP,
        ProductPrice,
        ProductMainImgUrl,
        ProductShortDesc,
        ProductLongDesc,
        ProductCategory,
        ProductBrand,
        ProductSize,
        ProductColor,
        ProductQuantity,
        ProductDiscount,
        ProductGST,
        ProductHSN,
      });
      console.log("i am here ")

      const savedProduct = await UploadProduct.save();
      res.send({ message: "Product Added", Data: savedProduct });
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

app.get("/getproduct/:id", (req, res) => {
  try {
    const { id } = req.params;
    Products.findOne({ _id: id })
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
    Products.find()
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
app.post("/sendOTP", (req, res) => {
  try {
    const { number, otp } = req.body;
    const apiKey = "8hr6gDk5D0uhtFVYC5qZWw"; // Use your API key here
    const apiSender = "MARSKY";
    const mobile = number; // Example mobile number
    const msg = `${otp} is your One-Time Password (OTP).\n-Sky Marketing`;
    const num = mobile;
    const ms = encodeURIComponent(msg);
    const url = `https://www.smsc.co.in/api/mt/SendSMS?APIKey=${apiKey}&senderid=${apiSender}&channel=2&DCS=0&flashsms=0&number=${num}&text=${ms}&route=44&EntityId=1101442370000075992&dlttemplateid=1107171851093422866`;
    fetch(url, {
      method: "POST",
      body: "",
    })
      .then((response) => response.text())
      .then((data) => {
        console.log("data-> ", data); // Assuming you want to log the response
        res.send({ data: data });
      })
      .catch((error) => {
        console.error("Error:", error);
        res.send({ error: error });
      });
  } catch {
    res.send("db error");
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
    if (!currentCustomer.ReferenceBy) console.log("customer not have refrreal");
    break;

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
    const userPurchases = {};

    await Promise.all(
      req.body.map(async (item) => {
        const {
          UserId,
          ProductMainImgUrl,
          ProductName,
          ProductPrice,
          ProductColor,
          ProductSize,
          ProductQuantity,
          _id,
        } = item;

        const Order = new Orders({
          UserId,
          ProductMainImgUrl,
          ProductName,
          ProductPrice,
          ProductColor,
          ProductSize,
          ProductQuantity,
          ProductId: _id,
        });

        await Order.save();

        // Calculate the total purchase amount for each user
        if (!userPurchases[UserId]) {
          userPurchases[UserId] = 0;
        }
        userPurchases[UserId] += ProductPrice * ProductQuantity;
      })
    );

    // Distribute rewards for each user
    await Promise.all(
      Object.keys(userPurchases).map(async (userId) => {
        const purchaseAmount = userPurchases[userId];
        await distributeRewards(userId, purchaseAmount);
      })
    );

    // Send a success response
    res.send({ message: "Order Placed" });
  } catch (error) {
    // Handle errors and send a failure response
    console.error(error);
    res.status(500).send({ message: "Order Fail" });
  }
});

app.get("/Orders/List", async (req, res) => {
  try {
    // Execute the query and await the result
    const resp = await Orders.find();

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
    const resp = await Orders.find({ UserId: req.params.id });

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

app.get("/GetCategory", async (req, res) => {
  try {
    const resp = await Category.find();

    if (resp && resp.length > 0) {
      const formattedCategories = resp.map((category) => ({
        id: category._id.toString(), // assuming _id is the MongoDB id
        parent_id: category.parent_id || "0", // assuming category has a parent_id field
        name: category.CategoryName,
        description: category.description || "", // assuming you have a description field
        image: category.image || "", // assuming there's an image field
        filter_groups: [], // modify as needed
        sub_categories: [
          {
            category_id: category._id.toString(),
            parent_id: 0,
            name: "all",
            image: category.image || "",
          },
        ],
      }));

      res.send({ success: true, categories: formattedCategories });
    } else {
      res.send({
        success: false,
        message: "No Category found",
        categories: [],
      });
    }
  } catch (error) {
    console.error(error);
    res.status(500).send({ success: false, message: "DB error" });
  }
});
app.get("/getCategory/:id", async (req, res) => {
  try {
    // Fetch the category data based on the ID
    const category = await Category.findOne({ _id: req.params.id });

    if (category) {
      // Fetch the products associated with this category by matching ProductCategory with the CategoryName
      const products = await Products.find({
        ProductCategory: category.CategoryName,
      });

      // Format the products according to your product schema and desired response
      const formattedProducts = products.map((product) => ({
        id: product._id.toString(),
        product_id:Math.floor(100000 + Math.random() * 900000),
        is_subscribe: "0", // Assuming this is not in your schema, defaulting to "0"
        category_id: product.ProductCategory, // Category ID from product
        average_rating: "0.0000", // Assuming you don't have this, defaulting to "0.0000"
        name: product.ProductName,
        web_name: product.ProductName, // Default to ProductName as no web_name in your schema
        description: product.ProductLongDesc || product.ProductShortDesc || "", // Prefer long description
        model: product.ProductHSN || "", // Using ProductHSN as model
        sku: product.ProductHSN || "", // Using ProductHSN as SKU
        location: "", // Assuming no location, defaulting to empty
        quantity: product.ProductQuantity || "0", // Default to "0" if no quantity
        image: product.ProductMainImgUrl || "", // Using ProductMainImgUrl
        details_image: product.ProductMainImgUrl || "", // Reusing the main image as details image
        sort_price: product.ProductPrice || "0.0000", // Using ProductPrice for sort_price
        price: product.ProductMRP || "0.0000", // Using ProductMRP
        special_price: product.ProductDiscount || "0.0000", // Using ProductDiscount as special price
        subtract: "1", // Assuming all products subtract stock, defaulting to "1"
        order_qty_limit: "20", // Defaulting to 20 for order limit
        price_prefix: "MRP", // Defaulting to "MRP"
        product_weight: product.ProductWeight || "0", // Assuming ProductWeight is part of the schema
        product_weight_unit: product.ProductWeightUnit || "", // Assuming weight unit is part of schema
        product_pack_type: product.ProductPackType || "", // Assuming pack type is part of schema
        front_display: "1", // Defaulting to "1"
        is_option: "0", // Defaulting to "0"
        is_customize: "0", // Defaulting to "0"
        message_on_card: "0", // Defaulting to "0"
        message_on_cake: "0", // Defaulting to "0"
        custom_msg: "",
        card_msg: "",
        options: [], // Assuming no options, defaulting to empty array
        seller: {}, // Assuming no seller data, defaulting to empty object
        shipping_options: [], // Assuming no shipping options, defaulting to empty array
        ondoor_product: "0", // Defaulting to "0"
        cnf_shipping_surcharge: "0", // Defaulting to "0"
        shipping_max_amount: "0", // Defaulting to "0"
        reward_points: "", // Assuming no reward points, defaulting to empty string
        discount_text: product.ProductDiscount
          ? `₹${product.ProductDiscount} OFF`
          : "", // Generating discount text
        discount_label: "", // Assuming no discount label, defaulting to empty
        image_array: [
          {
            type: 1,
            title: "",
            image_url: product.ProductMainImgUrl || "",
            video_url: "",
          },
        ],
        c_offer_id: 0, // Defaulting to "0"
        c_offer_type: 0, // Defaulting to "0"
        out_of_stock: product.ProductQuantity === 0 ? 1 : 0, // Check stock level
        sub_product: {}, // Assuming no sub-products, defaulting to empty object
      }));

      // Send the response
      res.send({
        success: true,
        data: [
          {
            unit: formattedProducts,
          },
        ],
      });
    } else {
      res.send({ success: false, message: "Category not found" });
    }
  } catch (error) {
    console.error(error);
    res.status(500).send({ success: false, message: "DB error" });
  }
});

app.delete("/deleteCategory/:id", (req, res) => {
  const { id } = req.params;
  try {
    Category.deleteOne({ _id: id })
      .then((item) => {
        res.send({ message: "Category Deleted" });
      })
      .catch((err) => {
        res.send({ message: "Error in Deleting" });
      });
  } catch {
    res.send({ message: "Error in Category Delete" });
  }
});
app.post("/AddCategory",   upload.single("image"),async (req, res) => {
  try {
    const {
      name,
    } = req.body;
      const base64String = req.file.buffer.toString("base64");

      // Upload the image to Cloudinary
      const result = await cloudinary.uploader.upload(
        `data:image/png;base64,${base64String}`,
        {
          folder: "Ecommerce", // Optional: set a folder in Cloudinary
          public_id: `product_category_${Date.now()}`, // Optional: set a unique identifier for the image
        }
      );

      const product_category = result.secure_url;
    // Create a new category object with the provided fields
    const newCategory = new Category({
      CategoryName:name,
      image: product_category // Default to empty string if no image
    });

    // Save the new category to the database
    const savedCategory = await newCategory.save();

    // Return a success message with the saved category data
    res.send({ success: true, message: "Category Added", data: savedCategory });
  } catch (err) {
    console.error(err);
    res.status(500).send({ success: false, message: "Error Adding Category" });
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

app.listen(PORT, function () {
  console.log(`Backend is running on Port: ${PORT}`);
});
