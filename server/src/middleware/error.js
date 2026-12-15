export const notFound = (req, res) => res.status(404).json({ message: 'Route not found' });

// Central error handler: consistent JSON errors, no stack traces leaked to clients.
export const errorHandler = (err, req, res, next) => {
  if (err.name === 'CastError') return res.status(400).json({ message: 'Invalid id' });
  if (err.code === 11000) return res.status(409).json({ message: 'Duplicate value' });
  if (err.name === 'ValidationError') return res.status(400).json({ message: err.message });
  const status = err.status || 500;
  if (status === 500) console.error(err);
  res.status(status).json({ message: status === 500 ? 'Internal server error' : err.message });
};
