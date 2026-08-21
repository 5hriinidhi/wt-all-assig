# Electricity Bill Calculator (Servlet + JSP + Bootstrap + jQuery)

A responsive electricity bill calculator built with a Java Servlet
back end and a JSP/Bootstrap/jQuery front end.

## ⚠️ Important note about XAMPP

XAMPP bundles **Apache, MySQL/MariaDB and PHP** — it does **not** run
Java Servlets or JSP out of the box. To run this project you need a
**Java Servlet container**, the standard one being **Apache Tomcat**.

You have two easy options:

1. **Install Apache Tomcat** (free, from https://tomcat.apache.org/) and
   deploy this app there. This is the standard way to run Servlet/JSP
   apps and is what your college/professor almost certainly expects.
2. If you specifically need XAMPP running, you can install **XAMPP +
   Tomcat side-by-side**, or use a distribution like **XAMPP with the
   Tomcat add-on**, but plain XAMPP alone will not execute the `.java`
   servlet.

The instructions below assume Apache Tomcat (8.5+ / 9+) and a JDK 8+
installed — this is the normal setup used in academic Servlet/JSP labs
even when the rest of the syllabus mentions XAMPP.

## Project Structure

```
ElectricityBillCalculator/
├── src/
│   └── com/billing/CalculateBillServlet.java   (Servlet - business logic)
├── WebContent/
│   ├── index.jsp                                (Main page - UI)
│   ├── css/style.css                             (Styling)
│   ├── js/script.js                              (jQuery - AJAX + rendering)
│   └── WEB-INF/
│       └── web.xml                               (Servlet mapping)
└── README.md
```

## How to Deploy (Eclipse — easiest way)

1. Open Eclipse (with the "Eclipse IDE for Enterprise Java and Web
   Developers" package, which includes Dynamic Web Project support).
2. `File → New → Dynamic Web Project` → name it `ElectricityBillCalculator`.
3. Choose your installed Apache Tomcat as the Target Runtime.
4. Copy `src/com/billing/CalculateBillServlet.java` into the project's
   `src` folder (Eclipse creates the `com.billing` package for you).
5. Copy `index.jsp`, `css/`, and `js/` into the project's `WebContent`
   (or `src/main/webapp`) folder.
6. Copy `WEB-INF/web.xml` into `WebContent/WEB-INF/`, replacing the
   auto-generated one.
7. Right-click the project → `Run As → Run on Server`.
8. Open `http://localhost:8080/ElectricityBillCalculator/` in your
   browser.

## How to Deploy (manual, no IDE)

1. Make sure you have **JDK** and **Apache Tomcat** installed, and that
   Tomcat's `lib/servlet-api.jar` (or `jakarta.servlet-api`) is on your
   classpath.
2. Compile the servlet:
   ```
   javac -cp "%CATALINA_HOME%\lib\servlet-api.jar" -d build src\com\billing\CalculateBillServlet.java
   ```
3. Create the deployable folder structure inside Tomcat's `webapps`:
   ```
   webapps/ElectricityBillCalculator/
   ├── index.jsp
   ├── css/style.css
   ├── js/script.js
   └── WEB-INF/
       ├── web.xml
       └── classes/com/billing/CalculateBillServlet.class
   ```
4. Copy the compiled `.class` file (with its `com/billing` package
   folders) into `WEB-INF/classes/`.
5. Start Tomcat (`startup.bat` / `catalina.sh run`) and visit:
   `http://localhost:8080/ElectricityBillCalculator/`

## How the app works

- `index.jsp` renders the Bootstrap form and result card.
- `js/script.js` (jQuery) validates the input, sends an AJAX **POST**
  request to `/calculateBill`, and re-renders the result card whenever
  new data comes back — this mirrors a React `useState` (the `billState`
  variable) + `useEffect` (the `renderResult()` function that runs
  whenever `billState` changes) pattern, done in vanilla jQuery.
- `CalculateBillServlet.java` reads the `units` parameter, applies the
  slab-wise tariff logic, and returns a JSON response — no full page
  reload happens.

## Tariff Slabs Used

| Slab              | Rate (Rs./unit) |
|-------------------|------------------|
| First 50 units    | 3.50             |
| Next 100 (51–150) | 4.00             |
| Next 100 (151–250)| 5.20             |
| Above 250         | 6.50             |

Example: 180 units →
- 50 × 3.50 = 175.00
- 100 × 4.00 = 400.00
- 30 × 5.20 = 156.00
- **Total = Rs. 731.00**
