# Schema documentation

Source of truth: `schema.sql`. Database: MySQL, character set utf8mb4. Four tables, plus a `sessions` table that `express-mysql-session` creates by itself on first start.

The Retention column is the team's proposal for the capstone. Change it if your instructor or the cafeteria says otherwise.

| Table.column | Type | Purpose | Required | Retention |
| --- | --- | --- | --- | --- |
| users.id | INT, auto-increment, primary key | Identifies an account | Yes | Until account deletion |
| users.name | VARCHAR(100) | Name shown in the top bar and the staff queue | Yes | Until account deletion |
| users.email | VARCHAR(150), unique | Login identity | Yes | Until account deletion |
| users.password_hash | VARCHAR(255) | bcrypt hash of the password; the password itself is never stored | Yes | Until account deletion |
| users.role | ENUM(customer, staff, admin), default customer | Decides which pages and actions the account can use | Yes | Until account deletion |
| users.is_active | TINYINT(1), default 1 | An admin sets 0 to block login and end open sessions | Yes | Until account deletion |
| users.created_at | TIMESTAMP | When the account was made | No | Until account deletion |
| menu_items.id | INT, auto-increment, primary key | Identifies a dish | Yes | While the dish exists |
| menu_items.name | VARCHAR(100) | Dish name on the menu and on order slips | Yes | While the dish exists |
| menu_items.description | VARCHAR(255) | Short description shown under the name | No | While the dish exists |
| menu_items.category | VARCHAR(50) | Groups dishes on the menu (Meals, Snacks, Drinks) | Yes | While the dish exists |
| menu_items.price | DECIMAL(8,2), at least 0 | Current price in pesos | Yes | While the dish exists |
| menu_items.is_available | TINYINT(1), default 1 | 0 means sold out and hidden from customers | Yes | While the dish exists |
| menu_items.created_at | TIMESTAMP | When the dish was added | No | While the dish exists |
| orders.id | INT, auto-increment, primary key | Order number shown to the customer and staff | Yes | See note below |
| orders.user_id | INT, foreign key to users.id | Who placed the order | Yes | See note below |
| orders.pickup_time | DATETIME | When the customer will collect it | Yes | See note below |
| orders.status | ENUM(pending, preparing, ready, completed, cancelled), default pending | Where the order is in the queue | Yes | See note below |
| orders.total | DECIMAL(10,2) | Sum of the order lines at the time of ordering | Yes | See note below |
| orders.notes | VARCHAR(255) | Customer's note, up to 255 characters | No | See note below |
| orders.created_at | TIMESTAMP | When the order was placed; the sales report groups by this date | Yes | See note below |
| order_items.id | INT, auto-increment, primary key | Identifies an order line | Yes | With its order |
| order_items.order_id | INT, foreign key to orders.id, deletes with the order | Which order the line belongs to | Yes | With its order |
| order_items.menu_item_id | INT, foreign key to menu_items.id | Which dish was ordered | Yes | With its order |
| order_items.quantity | INT, greater than 0 | How many (the app allows 1 to 20) | Yes | With its order |
| order_items.unit_price | DECIMAL(8,2) | Price at the time of ordering, so later price changes do not rewrite old orders | Yes | With its order |
| sessions (created by express-mysql-session) | table | Keeps logins across restarts and deploys | Yes | Expires after the session ends |

Note on orders: the sales report needs old orders, so keep them for the length of the course term, then delete or anonymise them with the cafeteria's agreement. A dish that appears in an order cannot be deleted (the foreign key blocks it); mark it as sold out instead.

Relationships: one user has many orders; one order has many order lines; one menu item appears in many order lines.
