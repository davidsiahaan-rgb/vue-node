import express from "express"
import db from "../db.js"
import exceljs from "exceljs"

const router = express.Router()

//download excel
router.get("/download", (req, res) => {
    db.query("SELECT * FROM users", async (err, results) => {
        if (err) {
            return res.status(500).json(err);
        }

    const data = results.map(user => (
        {
            name: user.name,
            email: user.email,
            tagihan: user.tagihan,
            status: user.status === 1 ? "Terkirim":"Belum Dikirim"
        }
    ));

        const workbook = new exceljs.Workbook();
        const worksheet = workbook.addWorksheet("Users");

        worksheet.columns = [
            { header: "Nama", key: "name" },
            { header: "Email", key: "email" },
            { header: "Tagihan", key: "tagihan" },
            { header: "Status Tagihan", key: "status" }
        ];

        worksheet.addRows(data);

        res.setHeader(
            "Content-Type",
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        );

        res.setHeader(
            "Content-Disposition",
            "attachment; filename=data_tagihan.xlsx"
        );

        await workbook.xlsx.write(res);
        res.end();
    });
});


// GET ALL
router.get("/", (req, res) => {
    const page = parseInt(req.query.page) || 1;
    const limit = 5;
    const offset = (page - 1) * limit;

    const countSql = "SELECT COUNT(*) AS total FROM users";
    db.query(countSql, (err, countResult) => {
        if (err) {
            return res.status(500).json(err);
        }
        const total = countResult[0].total;

        const dataSql = `SELECT * FROM users LIMIT ? OFFSET ?`;
        db.query(dataSql, [limit, offset], (err, result) => {
            if (err) {
                return res.status(500).json(err);
            }

            res.json({
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
                data: result
            });
        });
    });
});

// CREATE
router.post("/", (req, res) => {
    const { name, email, tagihan } = req.body

    const sql =
        "INSERT INTO users(name, email, tagihan) VALUES (?, ?, ?)"

    db.query(sql, [name, email, tagihan], (err, result) => {
        if (err) {
            return res.status(500).json(err)
        }

        res.json({
            message: "User berhasil ditambah",
            id: result.insertId
        })
    })
})

// GET ONE
router.get("/:id", (req, res) => {
    const { id } = req.params
    
    const sql = "SELECT * FROM users WHERE id=?"

    db.query(sql, [id], (err, result) => {
        if (err) {
            return res.status(500).json(err)
        }

        res.json(result)
    })
})

// UPDATE
router.put("/:id", (req, res) => {
    const { id } = req.params
    const { name, email, tagihan } = req.body

    const sql =
        "UPDATE users SET name=?, email=?, tagihan=? WHERE id=?"

    db.query(sql, [name, email, tagihan, id], (err) => {
        if (err) {
            return res.status(500).json(err)
        }

        res.json({
            message: "User berhasil diupdate"
        })
    })
})

// DELETE
router.delete("/:id", (req, res) => {
    const { id } = req.params

    const sql = "DELETE FROM users WHERE id=?"

    db.query(sql, [id], (err) => {
        if (err) {
            return res.status(500).json(err)
        }

        res.json({
            message: "User berhasil dihapus"
        })
    })
})


export default router