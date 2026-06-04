import express from "express"
import cron from "node-cron"
import db from "./db.js"
import cors from "cors"
import userRoutes from "./routes/users.js"

const app = express()

cron.schedule("0 0 * * *", () => {
    const sql = `
        UPDATE users
        SET status = 1
        WHERE status = 0
    `;

    db.query(sql, (err, result) => {
        if (err) {
            console.error("Cron Error:", err);
            return;
        }

        console.log(
            `Cron berjalan. ${result.affectedRows} data diupdate`
        );
    });
});

app.use(cors())
app.use(express.json())
app.use("/users", userRoutes)
app.listen(3000, () => {
    console.log("Server running di port 3000")
})