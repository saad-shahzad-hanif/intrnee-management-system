// Vercel API route handler
export default async function handler(req, res) {
  // Simple test endpoint
  return res.status(200).json({ 
    message: "Vercel API is working!",
    timestamp: new Date().toISOString()
  });
}