import express from "express";

const app = express();
const port = 3000;

app.get("/", (req, res) => {
	res.send("Hello World!");
});

app.get("/getMedia/:filePath", (req, res) => {
	const filePath = req.params.filePath;
	console.log(filePath);
	// TODO: Get file from file system
	res.send("Ok");
});

app.listen(port, () => {
	console.log(`Listening on https://localhost:${port}/`);
});
