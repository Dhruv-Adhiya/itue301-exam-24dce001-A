const notFoundHandler = (req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`,
  });
};

const errorHandler = (err, req, res, next) => {
  if (err.type === "entity.parse.failed") {
    return res.status(400).json({
      success: false,
      message: "Invalid JSON request body",
    });
  }

  if (err.name === "ValidationError") {
    const messages = Object.values(err.errors).map((e) => e.message);
    return res.status(400).json({
      success: false,
      message: messages.join(", "),
    });
  }

  if (err.name === "CastError") {
    return res.status(400).json({
      success: false,
      message: "Invalid resource identifier",
    });
  }

  if (err.code === 11000) {
    const fields = Object.keys(err.keyValue || {});
    const fieldLabel = fields.length ? fields.join(", ") : "field";
    return res.status(409).json({
      success: false,
      message: `Duplicate value for ${fieldLabel}`,
    });
  }

  console.error("Unhandled error:", err.message);
  return res.status(500).json({
    success: false,
    message: "Internal server error",
  });
};

module.exports = { notFoundHandler, errorHandler };
