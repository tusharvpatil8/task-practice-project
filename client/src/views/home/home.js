import React, { useState } from "react";

const CodeBlock = ({ code }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="relative bg-gray-100 p-2 rounded">
      <button
        onClick={handleCopy}
        className="absolute top-2 right-2 text-xs bg-gray-800 text-white px-2 py-1 rounded hover:bg-gray-600"
      >
        {copied ? "Copied!" : "Copy"}
      </button>
      <pre className="whitespace-pre-wrap text-sm">{code}</pre>
    </div>
  );
};

// Reusable Section with copy-all button
const Section = ({ title, description, code }) => {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <div className="font-semibold">{title}</div>
      </div>
      {description && (
        <div className="text-sm text-gray-600">{description}</div>
      )}
      <CodeBlock code={code} />
    </div>
  );
};

const Home = () => {
  return (
    <div className="p-4 space-y-6">
      {/* Title */}
      <div className="font-bold text-xl">1. Setting Up the Backend</div>

      <Section
        title="1.1. Create Project Folder"
        code={`mkdir mern-todo-app
cd mern-todo-app
npm init -y`}
      />

      <Section
        title="1.2. Install Dependencies"
        code={`npm install express mongoose body-parser cors dotenv 
npm install axios cookie-parser express-fileupload multer nodemon randomstring joi`}
      />

      <Section
        title="1.3. Setup package.json"
        code={`{
  "name": "server",
  "version": "1.0.0",
  "description": "Backend server setup",
  "main": "index.js",
  "scripts": {
    "start": "nodemon index.js",
    "dev": "nodemon index.js"
  },
  "dependencies": {
    "axios": "^1.10.0",
    "body-parser": "^2.2.0",
    "cookie-parser": "^1.4.7",
    "cors": "^2.8.5",
    "dotenv": "^16.3.1",
    "express": "^5.1.0",
    "express-fileupload": "^1.5.2",
    "joi": "^17.13.3",
    "mongoose": "^8.16.3",
    "multer": "^2.0.1",
    "nodemon": "^3.1.10",
    "randomstring": "^1.3.1"
  }
}`}
      />

      <Section
        title="1.4. Set Up the Server"
        description="Create a index.js file"
        code={`const express = require("express");
require("dotenv").config();
const cors = require("cors");
const bodyParser = require("body-parser");
const createError = require("http-errors");
const http = require("http");
const path = require("path");
const router = require("./routes/index");

const PORT = process.env.PORT || 8501;
const app = express();

require("./config/mongoDB");

app.use(cors({ origin: "*" }));
app.use(express.static(path.join(__dirname, "public")));
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: false }));

router.taskAPI(app);
router.commonRoutes(app);

app.all("/", (req, res) => {
  return res.status(200).send("server is running well.");
});

app.use((req, res, next) => {
  res.header("Access-Control-Allow-Origin", "*");
  res.header(
    "Access-Control-Allow-Headers",
    "Content-Type, Accept, access_token, X-Requested-With"
  );
  next();
});

app.use(async (req, res, next) => {
  const err = createError.BadRequest("URL not found");
  next(err);
});

app.use((err, req, res, next) => {
  if (err.code === 11000) {
    console.log("Mongo Duplication error: ", err);
    return res.send({
      success: false,
      status: err.status || 400,
      message: "Validation Failed, Data already exists",
    });
  } else {
    console.log(err);
    return res.status(err?.status || 500).send({
      success: false,
      status: err?.status || 500,
      message: err.message,
    });
  }
});

const server = new http.createServer(app);

server.listen(PORT, () => {
  console.log("server is running on", PORT);
});`}
      />

      <Section
        title="1.5. Create DB file"
        description="Create config/mongodb.js"
        code={`const mongoose = require("mongoose");

mongoose.set("strictQuery", false);
require("dotenv").config();

let mongoUrl;

const environment = process.env.PROJECT_MODE;

switch (environment) {
  case "production":
    mongoUrl = process.env.MONGODB_PROD_URL;
    break;
  case "stage":
    mongoUrl = process.env.MONGODB_STAGE_URL;
    break;
  case "development":
    mongoUrl = process.env.MONGODB_DEV_URL;
    break;
}

function mongoConnect() {
  mongoose
    .connect(mongoUrl)
    .then(async () => {
      console.log("DB connection successful!");
    })
    .catch((err) => {
      console.log(err);
      console.log("Error connecting DB!");
    });
}
process.on("SIGINT", async () => {
  await mongoose.connection.close();
  process.exit(0);
});

module.exports = mongoConnect();`}
      />

      <Section
        title="1.6. Create .env file"
        code={`### port    
PORT = 8501

### project stage == development, production or stage 
PROJECT_MODE = development
# PROJECT_MODE = stage
# PROJECT_MODE = production

### mongo creds
MONGODB_DEV_URL = mongodb://localhost:27017/task-app-db
MONGODB_PROD_URL = 
MONGODB_STAGE_URL =`}
      />

      <Section
        title="1.7. Create routes folder and index.js file"
        description="Create routes/index.js and task.routes.js files"
        code={`const task = require("./task.routes");
const common = require("./common.routes");

module.exports = {
  taskAPI: (app) => {
    app.use("/task", task);
  },
    commonRoutes: (app) => {
      app.use("/common", common);
    },
};



-----routes/task.routes.js----- 

const express = require("express");
const router = express.Router();
const taskController = require("../controllers/task/task.controller")
const validationSchemas = require("../validation/validation.schemas");
const { ValidateBody } = require("../validation/validation.method");

// -------------------------- Tasks -------------------------- //

router.post(
  "/add-task",
  ValidateBody(validationSchemas.taskSchema),
  taskController.addTask
);

router.put(
  "/edit-task/:id",
  ValidateBody(validationSchemas.taskSchema),
  taskController.editTask
);

router.delete(
  "/delete-task/:id",
  taskController.deleteTask
);
router.get("/get-one-task/:id",
   taskController.getOneTask);

router.post("/get-all-tasks", 
  taskController.getAllTask);

module.exports = router;

-----routes/common.routes.js----- 
const express = require("express");
const router = express.Router();
const fileUploadController = require("../controllers/common/fileUpload.controller");
const upload = require("../middleware/multer.upload");
//---------------------- file upload ----------------------//

router.post("/image", upload.single("image"), fileUploadController.uploadImage);

module.exports = router;

`}
      />

      <Section
        title="1.8. Create Validation"
        code={`----Validation/validation.methods.js----
const isset = require("isset");
const ValidateBody = (schema) => {
  return (req, res, next) => {
    const reqData = req.body;

    const { error, value } = schema.validate(reqData);

    if (error) {
      return res.status(400).json({
        success: false,
        message: \`validation error: \${error.details[0].message}\`,
        data: [],
      });
    }

    req.body = value;
    next();
  };
};

module.exports = {
  ValidateBody,
};

----Validation/validation.js----
const Joi = require("joi");

module.exports = {
  string: Joi.string().min(0),
  reqString: Joi.string().required(),
  reqArrayString: Joi.array().items(Joi.string()).min(1).required(),
  reqEmail: Joi.string()
    .email({ tlds: { allow: false } })
    .required(),
  email: Joi.string().email({ tlds: { allow: false } }),
  reqNumber: Joi.number().required(),
  reqArray: Joi.array().required(),
  reqBoolean: Joi.boolean().required(),
  date: Joi.date(),
  reqDate: Joi.date().required(),
  id: Joi.string()
    .pattern(/^[0-9a-fA-F]{24}$/)
    .required(),

  ----Validation/validation.schemas.js----

  const validate = require("./validation");
const Joi = require("joi");

module.exports = {

  // ----------------- Task Schema ----------------------------------------------

  taskSchema: Joi.object().keys({
    task_id: validate.string,
    title: validate.reqString,
    author: validate.reqString,
    publishedDate: validate.reqDate,
    content: validate.reqString,
    image: validate.reqString,
    thumbnailImage: validate.reqString,
  }),
};

};
`}
      />

      <Section
        title="1.9. Create Controller"
        description="Create controller/task.controller.js"
        code={`const taskServices = require("../../services/task.services");

module.exports = {
  addTask: async (req, res, next) => {
    try {
      let taskData = req.body;
      console.log("taskData", taskData);

      const createdTask = await taskServices.addTask(taskData);
      if (!createdTask) {
        return next(createError.InternalServerError("Error creating Task."));
      }
      return res.status(200).send({
        success: true,
        message: "Task added successfully.",
        data: createdTask,
      });
    } catch (err) {
      next(err);
    }
  },

  editTask: async (req, res, next) => {
    try {
      const taskId = req.params.id;
      const newData = req.body;
      const updatedTask = await taskServices.editTask(taskId, newData);
      return res.status(200).send({
        success: true,
        message: "Task updated successfully.",
        data: updatedTask,
      });
    } catch (err) {
      next(err);
    }
  },

  deleteTask: async (req, res, next) => {
    try {
      const taskId = req.params.id;
      console.log("taskId", taskId);
      await taskServices.deleteTask(taskId);
      return res.status(200).send({
        success: true,
        message: "Task deleted successfully.",
        data: {},
      });
    } catch (err) {
      next(err);
    }
  },

  getOneTask: async (req, res, next) => {
    try {
      const taskId = req.params.id;
      const task = await taskServices.getOneTask(taskId);
      if (!task) {
        return next(createError.NotFound("Task not found."));
      }
      return res.status(200).send({
        success: true,
        message: "Task retrieved successfully.",
        data: task,
      });
    } catch (err) {
      next(err);
    }
  },

    getAllTask: async (req, res, next) => {
      try {
        const { pageNo = 1, perPage = 10 } = req.body;
        const status = req.params.status;
        const search = req?.body?.search;
  
        const { taskList, count } = await taskServices.getAllTask(
          search,
          parseInt(pageNo),
          parseInt(perPage),
  
        );
  
        res.status(200).send({
          success: true,
          message: "Task retrieved successfully.",
          data: taskList,
          pagination: {
            count,
            perPage,
            pageNo,
            totalPages: Math.ceil(count / perPage),
          },
        });
      } catch (err) {
        next(err);
      }
    },
};

`}
      />

      <Section
        title="2.0. Create Services"
        description="Create services/task.services.js"
        code={`const Task = require("../models/task.model");

async function TaskearchQuery(search) {
  try {
    if (search) {
      const searchText = new RegExp(search, "i");
      return {
        $or: [
          { title: { $regex: searchText } },
          { content: { $regex: searchText } },
        ],
      };
    }
    return {};
  } catch (error) {
    console.error("TaskearchQuery error:", error);
    return {};
  }
}

module.exports = {
  addTask: async (reqData) => {
    try {
      const createdTask = await Task.create(reqData);
      if (!createdTask) {
        throw createError.InternalServerError("Error Creating Task");
      }
      return createdTask;
    } catch (err) {
      throw err;
    }
  },

  editTask: async (taskId, newData) => {
    console.log("taskId", taskId);
    console.log("newData", newData);
    try {
      const task = await Task.findOneAndUpdate({ _id: taskId }, newData, {
        new: true,
      });

      if (!task) {
        throw createError.BadRequest("Invalid task id.");
      }

      await task.save();

      return task;
    } catch (err) {
      throw err;
    }
  },

  deleteTask: async (taskId) => {
    console.log("taskId", taskId);
    try {
      const task = await Task.deleteOne({ _id: taskId });
      if (!task || task.deletedCount === 0) {
        throw createError.BadRequest("Invalid task id.");
      }
      return { message: "Task deleted successfully." };
    } catch (err) {
      throw err;
    }
  },

  getOneTask: async (taskId) => {
    console.log("taskId", taskId);
    try {
      const task = await Task.findById({ _id: taskId });
      if (!task) {
        throw createError.BadRequest("Invalid task id.");
      }
      return task;
    } catch (err) {
      throw err;
    }
  },

  getAllTask: async (search, pageNo, perPage) => {
    try {
      const skip = (pageNo - 1) * perPage;
      console.log("skip", skip);
      const searchQuery = await TaskearchQuery(search);
      console.log("searchQuery : ", JSON.stringify(searchQuery));
      const finalQuery = {  ...searchQuery };

      const taskList = await Task.aggregate([
        { $match: finalQuery },
        { $sort: { createdAt: -1 } },
        { $skip: skip },
        { $limit: perPage },
        {
          $project: {
            title: 1,
            content: 1,
            author: 1,
            createdAt: 1,
            publishedDate: 1,
            published: 1,
            image: 1,
            thumbnailImage: 1,
          },
        },
      ]);

      const count = await Task.countDocuments(finalQuery);

      return { taskList, count };
    } catch (err) {
      throw err;
    }
  },
};

`}
      />

      <Section
        title="2.1. Create Models"
        description="Create model/task.model.js"
        code={`const mongoose = require("mongoose");

const TasksSchema = new mongoose.Schema(
  {
    task_id: {
      type: String,
      required: true,
    },

    title: {
      type: String,
      required: true,
    },

    author: {
      type: String,
      required: true,
    },

    publishedDate: {
      type: Date,
    },

    content: {
      type: String,
      required: true,
    },

    image: {
      type: String,
      default:
        "https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=800&q=80",
      trim: true,
    },

    thumbnailImage: {
      type: String,
      default:
        "https://images.unsplash.com/photo-1531482615713-2afd69097998?auto=format&fit=crop&w=800&q=80",
      trim: true,
    },

    active: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model("Task", TasksSchema);
`}
      />

      <Section
        title="2.2. Multer File Upload Setup"
        description="Create routes/common.routes.js"
        code={`const express = require("express");
const router = express.Router();
const fileUploadController = require("../controller/common/fileUpload.controller");
const upload = require("../middleware/multer.upload");
//---------------------- file upload ----------------------//

router.post("/image", upload.single("image"), fileUploadController.uploadImage);

module.exports = router;

`}
      />

      <Section
        title="2.3. Multer File Upload Controller"
        description="Create common/fileUpload.controller.js"
        code={`const createError = require("http-errors");

module.exports = {
  uploadImage: (req, res) => {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        data: null,
        message: "No file uploaded",
      });
    }

    const imageUrl = \`\${req.protocol}://\${req.get("host")}/uploads/\${req.file.filename}\`;

    return res.status(200).json({
      success: true,
      message: "Image uploaded successfully",
      data: imageUrl,
    });
  },
};
`}
      />

      <Section
        title="2.4. Multer File Upload middleware"
        description="Create middleware/multer.upload.js"
        code={`const multer = require("multer");
const path = require("path");

// Storage configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/"); // Folder to save uploaded files
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  },
});

// File filter (optional - only allow image files)
const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png|gif/;
  const extName = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimeType = allowedTypes.test(file.mimetype);

  if (extName && mimeType) {
    return cb(null, true);
  } else {
    cb(new Error("Only images are allowed"));
  }
};

// Multer upload middleware
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5 MB limit
  fileFilter,
});

module.exports = upload;
`}
      />
    </div>
  );
};

export default Home;
