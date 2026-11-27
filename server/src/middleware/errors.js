export function notFound(_req, res) { res.status(404).json({ message: 'Route not found.' }); }
export function errorHandler(err, _req, res, _next) {
  if (err.code === 11000) return res.status(409).json({ message: 'An employee with this ID card number already exists.' });
  if (err.name === 'MulterError' || err.message?.includes('Only JPG')) return res.status(400).json({ message: err.message });
  if (err.name === 'ValidationError') return res.status(400).json({ message: Object.values(err.errors)[0].message });
  console.error(err.message);
  return res.status(500).json({ message: 'Something went wrong. Please try again.' });
}
