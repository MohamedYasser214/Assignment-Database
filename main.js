const express = require("express");
const app = express();
const port = 3000;
const mysql2 = require("mysql2");

const db = mysql2.createConnection({
  host: "localhost",
  port: "3307",
  user: "root",
  password: "",
  database: "retail_store_db",
});

db.connect((error) => {
  if (error) {
    console.log("Server Is Down ", error);
  }
  console.log(`DB Connected😎`);
});

app.get("/addCategory", (req, res, next) => {
  const addcategory = `ALTER TABLE products add column category VARCHAR(200)`;
  db.execute(addcategory, [], (error, data, fields) => {
    if (error) {
      return res.status(500).json({ Message: "Error Query", error });
    }
    return res.status(200).json({ Message: "Done", data });
  });
});

app.get("/removeCategory", (req, res, next) => {
  const removeCategory = `ALTER TABLE products drop column category`;
  db.execute(removeCategory, [], (error, data, fields) => {
    if (error) {
      return res.status(500).json({ Message: "Error Query" });
    }
    return res.status(200).json({ Message: "Done" });
  });
});

app.get("/cahangeNumber", (req, res, next) => {
  const cahangeNumber = `ALTER TABLE suppliers MODIFY  supplier_contact VARCHAR(15)`;
  db.execute(cahangeNumber, [], (error, data, fields) => {
    if (error) {
      return res.status(500).json({ Message: "Error Query" });
    }
    return res.status(200).json({ Message: "Done" });
  });
});

app.get("/addnotNull", (req, res, next) => {
  const addnotNull = `ALTER TABLE products MODIFY productName VARCHAR(100) NOT NULL`;
  db.execute(addnotNull, [], (error, data, fields) => {
    if (error) {
      return res.status(500).json({ Message: "Error Query" });
    }
    return res.status(200).json({ Message: "Done" });
  });
});

app.get("/addSupplierAndContact", (req, res, next) => {
  const addnotNull = `INSERT INTO suppliers SET supplier_name= ? , supplier_contact = ? `;
  db.execute(
    addnotNull,
    ["FreshFoods", "0100123456"],
    (error, data, fields) => {
      if (error) {
        return res.status(500).json({ Message: "Error Query" });
      }
      return res.status(200).json({ Message: "Done" });
    }
  );
});

app.post("/threeProduct", (req, res, next) => {
  const threeProduct = `INSERT INTO products (product_name , product_price , product_stock ,supplier_id) VALUES('Milk' , 15.00 , 50 ,(SELECT id FROM suppliers WHERE supplier_name='FreshFoods')), 
                                            ('Bread' , 10.00 , 30 ,(SELECT id FROM suppliers WHERE supplier_name='FreshFoods')),
                                            ('Eggs' , 20.00 , 40 , (SELECT id FROM suppliers WHERE supplier_name='FreshFoods'));`;
  db.execute(threeProduct, [], (error, data, fields) => {
    if (error) {
      return res.status(500).json({ Message: "Error Query", error });
    }
    return res.status(200).json({ Message: "Done" });
  });
});

app.post("addSaleMilk", (req, res, next) => {
  const getProductId = ` SELECT ProductID FROM Products WHERE ProductName = 'Milk`;

  db.execute(getProductId, [], (error, data, fields) => {
    if (err) {
      return res.status(500).json({ Message: "Error fetching product", err });
    }

    if (data.length === 0) {
      return res.status(404).json({ Message: "Product Milk not found" });
    }

    const productId = data[0].ProductID;
    const sale = {
      ProductID: productId,
      QuantitySold: 2,
      SaleDate: "2025-05-20",
    };
    db.query("INSERT INTO Sales SET ?", sale, (err2, data) => {
      if (err2) {
        return res.status(500).json({ Message: "Error inserting sale", err2 });
      }

      res.status(200).json({
        Message: "Sale record added successfully",
      });
    });
  });
});

app.patch("/update-bread-price", (req, res) => {
  const query = `UPDATE Products SET Price = ? WHERE ProductName = ?`;
  db.execute(query, [25.0, "Bread"], (error, result) => {
    if (error) {
      return res.status(500).json({ Message: "Error updating price", error });
    }
    res.status(200).json({
      Message: "Price of Bread updated to 25.00 ✅",
      affectedRows: result.affectedRows,
    });
  });
});

app.delete("deleteProduct", (req, res, next) => {
  const deleteProduct = `DELETE FROM product WHERE peoduct_name=?`;
  db.execute(deleteProduct, ["Eggs"], (error, data, fields) => {
    if (error) {
      return res.status(500).json({ Message: "Query Error", error });
    }
    return res.status(200).json({ Message: "Done" });
  });
});

app.get("/total-quantity-sold", (req, res) => {
  const query = `
    SELECT Products.ProductName , SUM(Sales.QuantitySold) AS TotalQuantitySold FROM Products
    JOIN Sales ON Products.ProductID = Sales.ProductID
    GROUP BY Products.ProductName
  `;

  db.query(query, (error, results) => {
    if (error) {
      return res.status(500).json({ Message: "Error fetching data", error });
    }

    res.status(200).json({
      Message: "Total quantity sold for each product",
      data: results,
    });
  });
});

app.get("/highest-stock", (req, res) => {
  const query = `
    SELECT *
    FROM Products
    ORDER BY StockQuantity DESC
    LIMIT 1
  `;

  db.query(query, (error, data) => {
    if (error) {
      return res.status(500).json({ message: "Error", error });
    }

    res.status(200).json({ Message: "Done", data });
  });
});

app.get("/suppliers-start-f", (req, res) => {
  const query = `
    SELECT *
    FROM suppliers
    WHERE supplier_name LIKE ?
  `;

  db.execute(query, ["F%"], (error, data) => {
    if (error) {
      return res.status(500).json({ message: "Error", error });
    }

    res.json(data);
  });
});

app.get("/unsold-products", (req, res) => {
  const query = `
    SELECT product.*
    FROM product
    LEFT JOIN Sales
    ON product.product_id = Sales.product_id
    WHERE Sales.product_id IS NULL
  `;

  db.query(query, (error, data) => {
    if (error) {
      return res.status(500).json({ message: "Error", error });
    }

    res.json(data);
  });
});


app.get("/sales-with-products", (req, res) => {
  const query = `
    SELECT 
      sales.sale_id,
      product.product_name,
      sales.sale_quantity,
      sales.sale_date
    FROM sales
    JOIN product
    ON Sales.product_id = product.product_id
  `;

  db.query(query, (error, data) => {
    if (error) {
      return res.status(500).json({ message: "Error", error });
    }

    res.json(data);
  });
});


app.get;
app.listen(port, () => {
  console.log(`Server is Running On Port ::: ${port}🚀`);
});
