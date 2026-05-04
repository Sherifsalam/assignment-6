import express from "express";
import mysql2 from "mysql2/promise";

const app = express();
const port = 3000;

const connection = await mysql2.createConnection({
  host: "localhost",
  user: "root",
  password: "",
  database: "retail_store",
});

const testConnection = async () => {
  try {
    await connection.query("SELECT 1");
    console.log("DB connected Successfully");
  } catch (err) {
    console.log("DB connection failed: " + err.message);
  }
};

const createTableProdQuery = `
  CREATE TABLE IF NOT EXISTS products (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    stock INT NOT NULL,
    supplier_id INT,
    FOREIGN KEY (supplier_id) REFERENCES suppliers(id)
  )
`;

const createTableSuppQuery = `
  CREATE TABLE IF NOT EXISTS suppliers (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    contact_number VARCHAR(20) NOT NULL
  )
`;

const createTableSalesQuery = `
  CREATE TABLE IF NOT EXISTS sales (
    id INT AUTO_INCREMENT PRIMARY KEY,
    product_id INT,
    quantity INT NOT NULL,
    sale_date DATE NOT NULL,
    FOREIGN KEY (product_id) REFERENCES products(id)
  )
`;

const addcolumnQuery = `
  ALTER TABLE products
  ADD COLUMN IF NOT EXISTS category VARCHAR(255) NOT NULL
`;

const dropColumnQuery = `
  ALTER TABLE products
  DROP COLUMN IF EXISTS category
`;

const updateColumnQuery = `
ALTER TABLE suppliers
MODIFY COLUMN  contact_number VARCHAR(15);
`;

const InsertSupp = `
  INSERT IGNORE INTO suppliers (id, name, contact_number) VALUES
  (1, 'FreshFoods', '01001234567')
`;

const InsertProd = `
  INSERT IGNORE INTO products (id, name, price, stock, supplier_id) VALUES
  (1, 'Milk', 15.00, 50, 1),
  (2, 'Bread', 10.00, 30, 1),
  (3, 'Eggs', 20.00, 40, 1)
`;

const InsertSale = `
  INSERT IGNORE INTO sales (id, product_id, quantity, sale_date) VALUES
  (1, 1, 2, '2025-05-20')
`;

const UpdateProd = `
UPDATE products SET price = 25.00 WHERE id = 2
`;

const DeleteProd = `
  DELETE FROM products WHERE id = 3
  `;

const getTotalQuantitySold = `
  SELECT p.name, SUM(s.quantity) AS total_quantity_sold
  FROM sales s
  JOIN products p ON s.product_id = p.id
  GROUP BY p.id, p.name
  `;

const getHighestStock = `
SELECT name, stock
FROM products
ORDER BY stock DESC
LIMIT 1
`;

const SuppStartingWithF = `
      SELECT id, name, contact_number
      FROM suppliers
      WHERE name LIKE 'F%'
    `;

const Get_All_Sales = `
select s.id, p.name as product_name, s.quantity, s.sale_date
from sales s
join products p on s.product_id = p.id
`;


const createUserQuery = `
  CREATE USER IF NOT EXISTS 'store_manager'@'localhost' IDENTIFIED BY 'manager_password'
`;

const grantPermissionsQuery = `
  GRANT SELECT, INSERT, UPDATE ON retail_store.* TO 'store_manager'@'localhost'
`;


const revokeUpdateQuery = `
  REVOKE UPDATE ON retail_store.* FROM 'store_manager'@'localhost'
`;


const grantDeleteOnSalesQuery = `
  GRANT DELETE ON retail_store.sales TO 'store_manager'@'localhost'
`;


const createTable = async () => {
  try {
    await connection.execute(createTableSuppQuery);
    await connection.execute(createTableProdQuery);
    await connection.execute(createTableSalesQuery);
    await connection.execute(addcolumnQuery);
    await connection.execute(dropColumnQuery);
    await connection.execute(updateColumnQuery);
    await connection.execute(InsertSupp);
    await connection.execute(InsertProd);
    await connection.execute(InsertSale);
    await connection.execute(UpdateProd);
    await connection.execute(DeleteProd);
    await connection.execute(getTotalQuantitySold);
    await connection.execute(getHighestStock);
    await connection.execute(Get_All_Sales);
    await connection.execute(SuppStartingWithF);
    await connection.execute(createUserQuery);
    await connection.execute(grantPermissionsQuery);
    await connection.execute(revokeUpdateQuery);
    await connection.execute(grantDeleteOnSalesQuery);
    console.log("Tables created and successfully");
  } catch (err) {
    console.log("Error creating tables: " + err.message);
  }
};

await createTable();
await testConnection();
app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});
