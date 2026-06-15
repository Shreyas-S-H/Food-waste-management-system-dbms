package dao;

import model.FoodDonation;
import util.DBConnection;

import java.sql.*;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

public class FoodDonationDAO {

    public boolean addDonation(FoodDonation donation) {
        String sql = "INSERT INTO FOOD_DONATION (donor_id, food_name, quantity, unit, prepared_on, expiry_datetime, status, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?)";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, donation.getDonorId());
            ps.setString(2, donation.getFoodName());
            ps.setDouble(3, donation.getQuantity());
            ps.setString(4, donation.getUnit());
            ps.setTimestamp(5, donation.getPreparedOn());
            ps.setTimestamp(6, donation.getExpiryDatetime());
            ps.setString(7, donation.getStatus() != null ? donation.getStatus() : "Available");
            ps.setString(8, donation.getNotes());
            return ps.executeUpdate() > 0;
        } catch (SQLException e) {
            e.printStackTrace();
            return false;
        }
    }

    public List<FoodDonation> getAllDonations() {
        List<FoodDonation> list = new ArrayList<>();
        String sql = "SELECT fd.*, d.donor_name, n.ngo_name FROM FOOD_DONATION fd " +
                     "JOIN DONOR d ON fd.donor_id = d.donor_id " +
                     "LEFT JOIN NGO n ON fd.ngo_id = n.ngo_id " +
                     "ORDER BY fd.donation_id DESC";
        try (Connection conn = DBConnection.getConnection();
             Statement stmt = conn.createStatement();
             ResultSet rs = stmt.executeQuery(sql)) {
            while (rs.next()) {
                list.add(mapResultSetToFoodDonation(rs));
            }
        } catch (SQLException e) {
            e.printStackTrace();
        }
        return list;
    }

    public List<FoodDonation> getDonationsByDonor(int donorId) {
        List<FoodDonation> list = new ArrayList<>();
        String sql = "SELECT fd.*, d.donor_name, n.ngo_name FROM FOOD_DONATION fd " +
                     "JOIN DONOR d ON fd.donor_id = d.donor_id " +
                     "LEFT JOIN NGO n ON fd.ngo_id = n.ngo_id " +
                     "WHERE fd.donor_id = ? " +
                     "ORDER BY fd.donation_id DESC";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, donorId);
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    list.add(mapResultSetToFoodDonation(rs));
                }
            }
        } catch (SQLException e) {
            e.printStackTrace();
        }
        return list;
    }

    public List<FoodDonation> getAvailableDonations() {
        List<FoodDonation> list = new ArrayList<>();
        // Query as requested: Available Food
        String sql = "SELECT donation_id, food_name, quantity, unit, expiry_datetime FROM FOOD_DONATION WHERE status = 'Available'";
        try (Connection conn = DBConnection.getConnection();
             Statement stmt = conn.createStatement();
             ResultSet rs = stmt.executeQuery(sql)) {
            while (rs.next()) {
                FoodDonation donation = new FoodDonation();
                donation.setDonationId(rs.getInt("donation_id"));
                donation.setFoodName(rs.getString("food_name"));
                donation.setQuantity(rs.getDouble("quantity"));
                donation.setUnit(rs.getString("unit"));
                donation.setExpiryDatetime(rs.getTimestamp("expiry_datetime"));
                list.add(donation);
            }
        } catch (SQLException e) {
            e.printStackTrace();
        }
        return list;
    }

    public boolean acceptDonation(int donationId, int ngoId) {
        String sql = "UPDATE FOOD_DONATION SET ngo_id = ?, status = 'Accepted' WHERE donation_id = ? AND status = 'Available'";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, ngoId);
            ps.setInt(2, donationId);
            return ps.executeUpdate() > 0;
        } catch (SQLException e) {
            e.printStackTrace();
            return false;
        }
    }

    public boolean updateDonationStatus(int donationId, String status) {
        String sql = "UPDATE FOOD_DONATION SET status = ? WHERE donation_id = ?";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, status);
            ps.setInt(2, donationId);
            return ps.executeUpdate() > 0;
        } catch (SQLException e) {
            e.printStackTrace();
            return false;
        }
    }

    public boolean updateDonation(FoodDonation fd) {
        String sql = "UPDATE FOOD_DONATION SET donor_id=?, ngo_id=?, food_name=?, quantity=?, unit=?, prepared_on=?, expiry_datetime=?, status=?, notes=? WHERE donation_id=?";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, fd.getDonorId());
            if (fd.getNgoId() == null) {
                ps.setNull(2, Types.INTEGER);
            } else {
                ps.setInt(2, fd.getNgoId());
            }
            ps.setString(3, fd.getFoodName());
            ps.setDouble(4, fd.getQuantity());
            ps.setString(5, fd.getUnit());
            ps.setTimestamp(6, fd.getPreparedOn());
            ps.setTimestamp(7, fd.getExpiryDatetime());
            ps.setString(8, fd.getStatus());
            ps.setString(9, fd.getNotes());
            ps.setInt(10, fd.getDonationId());
            return ps.executeUpdate() > 0;
        } catch (SQLException e) {
            e.printStackTrace();
            return false;
        }
    }

    public boolean deleteDonation(int donationId) {
        String sql = "DELETE FROM FOOD_DONATION WHERE donation_id = ?";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, donationId);
            return ps.executeUpdate() > 0;
        } catch (SQLException e) {
            e.printStackTrace();
            return false;
        }
    }

    // ==========================================
    // REQUIRED SQL REPORTS IMPLEMENTATIONS
    // ==========================================

    /**
     * Report: Total Quantity By Donor
     */
    public Map<String, Double> getTotalQuantityByDonor() {
        Map<String, Double> map = new HashMap<>();
        String sql = "SELECT d.donor_name, SUM(fd.quantity) AS total_quantity " +
                     "FROM DONOR d " +
                     "JOIN FOOD_DONATION fd ON d.donor_id = fd.donor_id " +
                     "GROUP BY d.donor_name";
        try (Connection conn = DBConnection.getConnection();
             Statement stmt = conn.createStatement();
             ResultSet rs = stmt.executeQuery(sql)) {
            while (rs.next()) {
                map.put(rs.getString("donor_name"), rs.getDouble("total_quantity"));
            }
        } catch (SQLException e) {
            e.printStackTrace();
        }
        return map;
    }

    /**
     * Report: NGO Receiving Highest Quantity
     */
    public Map<String, Object> getNgoReceivingHighestQuantity() {
        Map<String, Object> map = new HashMap<>();
        String sql = "SELECT n.ngo_name, SUM(fd.quantity) AS total_quantity " +
                     "FROM NGO n " +
                     "JOIN FOOD_DONATION fd ON n.ngo_id = fd.ngo_id " +
                     "GROUP BY n.ngo_name " +
                     "ORDER BY total_quantity DESC " +
                     "LIMIT 1";
        try (Connection conn = DBConnection.getConnection();
             Statement stmt = conn.createStatement();
             ResultSet rs = stmt.executeQuery(sql)) {
            if (rs.next()) {
                map.put("ngo_name", rs.getString("ngo_name"));
                map.put("total_quantity", rs.getDouble("total_quantity"));
            }
        } catch (SQLException e) {
            e.printStackTrace();
        }
        return map;
    }

    private FoodDonation mapResultSetToFoodDonation(ResultSet rs) throws SQLException {
        FoodDonation fd = new FoodDonation(
            rs.getInt("donation_id"),
            rs.getInt("donor_id"),
            rs.getObject("ngo_id") != null ? rs.getInt("ngo_id") : null,
            rs.getString("food_name"),
            rs.getDouble("quantity"),
            rs.getString("unit"),
            rs.getTimestamp("prepared_on"),
            rs.getTimestamp("expiry_datetime"),
            rs.getString("status"),
            rs.getString("notes")
        );
        // Try getting labels
        try { fd.setDonorName(rs.getString("donor_name")); } catch (Exception e) {}
        try { fd.setNgoName(rs.getString("ngo_name")); } catch (Exception e) {}
        return fd;
    }
}
