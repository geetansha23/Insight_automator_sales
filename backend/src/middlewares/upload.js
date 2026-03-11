import multer from "multer";

const ALLOWED_EXTENSIONS = [".csv", ".xlsx"];

const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  const ext = "." + file.originalname.split(".").pop().toLowerCase();
  if (!ALLOWED_EXTENSIONS.includes(ext)) {
    return cb(new Error("Only .csv and .xlsx files are accepted."), false);
  }
  cb(null, true);
};

export const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
});