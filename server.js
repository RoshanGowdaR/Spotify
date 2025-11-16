const express = require("express");
const cors = require("cors");
const path = require("path");
const fs = require("fs");

const app = express();
const PORT = 8000;

app.use(cors());
app.use(express.static(path.join(__dirname)));
app.use("/songs", express.static(path.join(__dirname, "songs")));

// ✅ FIXED route (uses regex-like wildcard pattern)
app.get(/^\/songs\/(.*)$/, (req, res) => {
    const folderPath = path.join(__dirname, req.path);

    fs.readdir(folderPath, (err, files) => {
        if (err) {
            return res.status(404).send("Folder not found");
        }

        let html = `<h2>Index of ${req.path}</h2><ul>`;
        files.forEach(file => {
            html += `<li><a href="${req.path.endsWith('/') ? req.path : req.path + '/'}${file}">${file}</a></li>`;
        });
        html += "</ul>";
        res.send(html);
    });
});

app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "index.html"));
});

app.listen(PORT, () => {
    console.log(`✅ Server running at http://127.0.0.1:${PORT}`);
});
