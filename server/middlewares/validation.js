export const validateConnectCode = (req, res, next) => {
  const { connectCode } = req.query;

  if (
    !connectCode ||
    typeof connectCode !== "string" ||
    connectCode.length < 6
  ) {
    return res.status(400).json({ message: "Invalid connect code" });
  }

  next();
};
