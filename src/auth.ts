import express from "express";

const router = express.Router(); 

router.post('/login', (req, res) => {
  const { username } = req.body; 
  const { password } = req.body; 

  if (typeof username !== "string") {
    return res.status(400).json({
      error: "Username is required"
    });
  }

  if (username !== process.env.AUTH_USERNAME) {
    return res.status(401).json({
      error: "Invalid username"
    })
  }

  if (typeof password !== "string") {
    return res.status(400).json({
      error: "Password is required"
    });
  }

  if (password !== process.env.AUTH_PASSWORD) {
    return res.status(401).json({
      error: "Invalid password"
    });
  }
  
  return res.status(200).json({
    message: "Authentication successful"
  })
})

export default router; 