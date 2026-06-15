# Smart Food Waste Management & Redistribution System

A full-stack enterprise web application built using **Java Servlets, JSP/JSTL, JDBC, Maven, Bootstrap 5**, and **MySQL** to address ecological food waste. The platform provides a shared workflow connecting food donors (restaurants, events, hotels) with NGOs and local transport agents to securely collect and redistribute surplus supplies.

---

## 🚀 Key Architectural Modules

1. **Donor Module**: Adds food donations specifying prepared time, expiry, and weight; manages active records.
2. **NGO Module**: Claims active donations, validates routes, and coordinates with delivery agents.
3. **Delivery Agent Module**: Operates real-time delivery logs, changing states: *Pending* ➔ *Picked Up* ➔ *Delivered*.
4. **Admin Module (KPI Hub)**: Centrally manages registries, schedules logistics, manages recipient rosters and dependents, and views SQL reports.

---

## 🛠️ Technology Stack & Requirements

- **Java SE Development Kit**: JDK 17 (or high version compatibility)
- **Servlet Runtime Container**: Apache Tomcat 10.x+ (Uses the modern `jakarta.servlet` namespace)
- **Database Server**: MySQL (Compatible with phpMyAdmin or standalone command line)
- **Integrated IDE**: Eclipse IDE, IntelliJ IDEA, or VS Code
- **Dependency Pipeline Manager**: Apache Maven 3.x+

---

## 📦 Project Directory Structure

```text
FoodWasteManagement/
│
├── database/
│   └── food_waste_db.sql        <-- Full SQL schema + seeds (phpMyAdmin compatible)
│
├── src/main/java/
│   ├── controller/               <-- Servlets: Login, Register, Donation, Delivery, Admin Routing
│   ├── dao/                      <-- Data Access Objects: PreparedStatements, SQL executions
│   ├── model/                    <-- Models: Recipient, Dependent, NGO, Donor, FoodDonation, Agent
│   └── util/
│       └── DBConnection.java     <-- Reusable MySQL JDBC Driver connection class
│
├── src/main/webapp/
│   ├── css/                      <-- Bootstrap 5 details and custom sustainability CSS layout
│   ├── js/                       <-- ChartJS and action handlers
│   └── jsp/                      <-- Servlets dynamic views mapping
│
└── pom.xml                       <-- Maven XML for dependencies (Jakarta, JSTL, MySQL)
```

---

## 💾 Database Setup Instructions (phpMyAdmin)

1. Open your local web server control panel (e.g., **XAMPP**, **WAMP**, or **MAMP**) and start **MySQL**.
2. Open your browser and navigate to the phpMyAdmin panel: `http://localhost/phpmyadmin/`.
3. In the left navigation sidebar, click **New** to create a database:
   - **Database Name**: `food_waste_db`
   - **Collation**: `utf8mb4_general_ci`
   - Click **Create**.
4. Select your newly created `food_waste_db` from the database list.
5. In the top tabs bar, click on **Import**.
6. Under the **File to import** section, click **Browse.../Choose File** and select the schema script: `/database/food_waste_db.sql`.
7. Keep other options default, scroll to the bottom, and click the **Import** button.
8. If successful, all 7 tables (`DONOR`, `NGO`, `FOOD_DONATION`, `DELIVERY_AGENT`, `DELIVERY`, `RECIPIENT`, `DEPENDENT`) will be created and populated with demo seed records.

---

## ⚙️ Project Import & Tomcat Server Configuration

### For Eclipse IDE / Enterprise Web:
1. Open Eclipse and go to **File ➔ Import...**
2. Choose **Maven ➔ Existing Maven Projects** and click *Next*.
3. Browse to select your extracted `/FoodWasteManagement/` folder containing `pom.xml`, select it, and click *Finish*. Maven will automatically resolve and download dependencies.
4. Set up Tomcat 10 as your server runtime:
   - Go to **Windows ➔ Preferences ➔ Server ➔ Runtime Environments**.
   - Click **Add**, select **Apache Tomcat v10.x**, and point it to your local Tomcat 10 installation directory.
5. In the **Servers** tab, click **New ➔ Server**, choose **Tomcat v10.x Server**, add the `FoodWasteManagement` project to the server resources, and click *Finish*.
6. Right-click the server in the Tomcat panel and choose **Start**.
7. Access the app directory inside your browser: `http://localhost:8080/FoodWasteManagement/`.

### For IntelliJ IDEA Ultimate:
1. Open IntelliJ and choose **Open**, select the `/FoodWasteManagement/` directory.
2. Under **Run/Debug Configurations**, click **Add New Configuration (+)** and select **Tomcat Server ➔ Local**.
3. Under the **Deployment** tab of the config dialog, click add (**+**), select **Artifact**, choose `FoodWasteManagement:war` or `FoodWasteManagement_war exploded`, and define the application context path as `/FoodWasteManagement`.
4. Click **Run** or **Debug**. The default browser page should boot to the user login dashboard immediately!

---

## 📊 Analytical SQL Queries Standard Results Reference

These SQL statements are hardcoded as reusable prepared queries inside their respective DAO files:

1. **Available Food Items Search Summary**:
   Returns any fresh donations that haven't been claimed by any NGO yet.
2. **Aggregated Donor Volumes Tracker**:
   Totals the quantities of fresh foods supplied by each restaurant/hotel to rank the top sustainability advocates.
3. **Delivery Logistics Status Reports**:
   Correlates the courier agent details, target non-profits name, and delivery stage.
4. **NGO Intake Records Leader**:
   Captures the NGO receiving the highest food quantity to optimize local operations allocation.
5. **Beneficiary Household (Dependent) Quantities**:
   Queries total dependents per charity recipient node via an aggregated outer join.

---

*Crafted for sustainable food distribution systems with ❤️.*
