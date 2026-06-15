package util;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;

/**
 * Reusable JDBC Connection manager for Smart Food Waste Management System.
 */
public class DBConnection {
    private static final String URL = "jdbc:mysql://localhost:3306/food_waste_db";
    private static final String USERNAME = "root";
    private static final String PASSWORD = "";
    private static final String DRIVER_CLASS = "com.mysql.cj.jdbc.Driver";

    static {
        try {
            // Load MySQL Server Driver explicitly
            Class.forName(DRIVER_CLASS);
            System.out.println("JDBC Driver Registered Successfully.");
        } catch (ClassNotFoundException e) {
            System.err.println("Database Connection Fail: MySQL Driver not found.");
            e.printStackTrace();
        }
    }

    /**
     * Establishes and returns a connection to the database.
     * @return Connection object
     * @throws SQLException if a database access error occurs
     */
    public static Connection getConnection() throws SQLException {
        return DriverManager.getConnection(URL, USERNAME, PASSWORD);
    }

    /**
     * Closes DB resources safely to prevent resource leaks.
     */
    public static void closeConnection(Connection conn) {
        if (conn != null) {
            try {
                conn.close();
            } catch (SQLException e) {
                System.err.println("Failed to close Connection object.");
                e.printStackTrace();
            }
        }
    }
}
