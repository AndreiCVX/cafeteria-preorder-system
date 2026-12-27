# User guide: Cafeteria Pre-order System

This guide is organised by task. Find what you want to do, then follow the numbered steps. Every example uses invented names and data.

Screenshots: save each one in `docs/deployment/img/` under the name shown, and replace the line "Screenshot needed" with the image. Crop out anything real.

Which tasks are mine?

| If you are a... | Read |
| --- | --- |
| Customer (student or staff member who orders food) | Tasks 1 to 6 |
| Cafeteria staff | Tasks 7 to 10 |
| Administrator | Tasks 11 to 13 |

---

## For everyone

### Task 1. Create an account and log in for the first time

Purpose: get your own account so you can order food.

1. Open the site's address in your browser.
2. Click **Sign up** in the top right.
3. Type your full name, your email address, and a password of 8 to 72 characters. Type the password again in the confirmation box.
4. Click **Create account**.
5. On the login page, type your email and password and click **Log in**.

Expected result: you land on the menu page and your name appears in the top bar. Everyone who signs up starts as a customer. Only an administrator can give you a staff or admin role.

Screenshot needed: `img/guide-1-signup.png`

### Task 2. Log out

1. Click **Log out** in the top right.

Expected result: you return to the login page. Opening a private page such as My orders now sends you back to the login page.

---

## For customers

### Task 3. Find a dish

Purpose: see what is on offer today and what it costs.

1. Click **Menu** in the top bar.
2. To look for something specific, type part of its name in the search box and click **Search**. For example, type `Iced` to find Iced Tea.
3. To go back to everything, click **Show the full menu**.

Expected result: dishes appear grouped by category (Meals, Snacks, Drinks) with their prices. Dishes marked sold out are not listed.

Screenshot needed: `img/guide-3-menu.png`

### Task 4. Build your order

Purpose: choose what you want and how many.

1. On the **Menu** page, find the dish.
2. Set the quantity next to it (a whole number from 1 to 20).
3. Click **Add to order**.
4. Repeat for every dish you want.
5. To change your mind, click **My order** in the top bar and click **Remove** next to a dish.

Expected result: the message "Added to your order." appears, and the number on **My order** goes up.

Screenshot needed: `img/guide-4-add.png`

### Task 5. Place your pre-order

Purpose: tell the cafeteria when you will collect your food.

1. Click **My order** in the top bar and check the list and the total.
2. Under "When will you pick it up?", choose the date and time, or click one of the quick buttons such as **In 30 minutes**. The time must be at least 10 minutes from now and inside the cafeteria's opening hours (7:00 to 17:00).
3. If you like, add a short note, up to 255 characters, for example `no onions`.
4. Click **Place pre-order**.

Expected result: you land on **My orders** with the message "Order #<number> placed!" Your new order shows its pickup time and the status Pending. Payment is made when you collect.

If you see an error: the page keeps what you typed and says what to change, such as choosing a time inside opening hours.

Screenshot needed: `img/guide-5-place.png`

### Task 6. Check or cancel an order

Purpose: see where your order is, or cancel it before the kitchen starts.

1. Click **My orders** in the top bar.
2. Find your order. The progress bar shows Placed, Preparing, Ready and Picked up.
3. To cancel, click **Cancel order** and confirm. You can only cancel an order that is still Pending.

Expected result: the message "Order cancelled." appears and the order is stamped Cancelled.

Screenshot needed: `img/guide-6-orders.png`

---

## For cafeteria staff

### Task 7. Work through the orders queue

Purpose: prepare orders in pickup-time order and tell customers when they are ready.

1. Log in and click **Orders** in the top bar.
2. Orders are listed by pickup time. Start with the earliest.
3. On an order, click **Start preparing** when you begin it.
4. Click **Mark ready** when it is packed.
5. Click **Mark picked up** when the customer has collected it.

Expected result: after each click the page shows "Order #<number> is now preparing", "ready" or "completed". The customer sees the new status on their My orders page after reloading. Finished and cancelled orders move to the section "Picked up and cancelled". You cannot skip a step.

Screenshot needed: `img/guide-7-queue.png`

### Task 8. Add a dish

1. Click **Menu items** in the top bar, then **Add menu item**.
2. Fill in the name, category, price (from 0.01 to 9999) and an optional description.
3. Click **Save item**.

Expected result: the dish appears in the list and on the customer menu.

Screenshot needed: `img/guide-8-add-dish.png`

### Task 9. Mark a dish as sold out, or available again

1. Click **Menu items** in the top bar.
2. Click the switch next to the dish. It changes between Available and Sold out.

Expected result: customers no longer see a sold-out dish on the menu.

### Task 10. Change or remove a dish

1. Click **Menu items** in the top bar.
2. To change a dish, click **Edit**, change the fields and click **Save item**.
3. To remove a dish, click **Delete** and confirm. A dish that is part of past orders cannot be deleted; mark it as sold out instead.

---

## For administrators

### Task 11. Change someone's role

Purpose: give a colleague staff access, or return an account to customer.

1. Log in and click **Users** in the top bar.
2. Find the person in the list.
3. Choose the new role in the box next to their name and click **Save role**.

Expected result: the page shows the change. The change applies to the person's next page, even if they are logged in. You cannot change your own role.

Screenshot needed: `img/guide-11-users.png`

### Task 12. Block or restore an account

1. Click **Users** in the top bar.
2. Click **Deactivate** next to the account and confirm. To restore it, click **Reactivate**.

Expected result: the status changes between Active and Deactivated. A deactivated person is signed out at their next click and cannot log in.

### Task 13. Read the sales summary

1. Click **Sales** in the top bar.
2. Choose the **From** and **To** dates and click **Show report**.

Expected result: you see the number of orders, total sales and best sellers for that period. Cancelled orders are not counted. "From" must not be after "To".

Screenshot needed: `img/guide-13-sales.png`

---

## Troubleshooting

| What you see | What to do |
| --- | --- |
| "Invalid email or password." | Check the email and retype the password. Passwords are case-sensitive. If your account was deactivated, ask an administrator. |
| "That email is already registered." | You already have an account. Use **Log in** instead. |
| "Your session has ended because this account is no longer active." | An administrator deactivated the account. Ask them to reactivate it. |
| "Please log in to continue." | Your session ended. Log in again. |
| "You do not have permission to view this page." | Your role does not include that page. Ask an administrator if you need access. |
| "This form has expired or did not come from this site." | Go back, reload the page, and submit the form again. |
| "The cafeteria is open 7:00-17:00..." | Choose a pickup time inside opening hours. |
| "Pickup time must be at least 10 minutes from now." | Choose a later time. |
| An item is missing from the menu | It is sold out. Ask the cafeteria staff. |
| The page looks plain, without colours | The styling loads from the internet. Check your connection and reload. |
| The site is slow on the first visit | It may be waking up after being idle. Wait about half a minute and reload. |
