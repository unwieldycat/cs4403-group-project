import express from "express";
import path from "path";

const app = express();
const port = 3000;
const projectRoot = path.resolve(import.meta.dirname, "../");
const mediaDir = path.join(projectRoot, "/media")

app.get("/", (req, res) => {
	res.send("Hello World!");
});

// exploit filePath needs to be URL encoded: use %2F instead of /
// otherwise browser will try to compress URL which ruins path traversal
// http://localhost:3000/getMedia/%2F..%2Fsecret%2Fmedia%2FPatrick_in_stop-motion.webp
app.get("/getMedia/:filePath", (req, res) => {
	const filePath = req.params.filePath;
	console.log(filePath)
	const fullFilePath = path.join(mediaDir, filePath)
	console.log(fullFilePath);
	res.sendFile(fullFilePath)
});

app.listen(port, () => {
	console.log(`Listening on https://localhost:${port}/`);
});
