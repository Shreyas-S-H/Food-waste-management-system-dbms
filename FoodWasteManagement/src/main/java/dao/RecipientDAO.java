package dao;

import model.Recipient;
import util.DBConnection;

import java.sql.*;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

public class RecipientDAO {

    public boolean addRecipient(Recipient rec) {
        String sql = "INSERT INTO RECIPIENT (delivery_id, recipient_name, phone, street, city, state, pincode) VALUES (?, ?, ?, ?, ?, ?, ?)";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            if (rec.getDeliveryId() == null) {
                ps.setNull(1, Types.INTEGER);
            } else {
                ps.setInt(1, rec.getDeliveryId());
            }
            ps.setString(2, rec.getRecipientName());
            ps.setString(3, rec.getPhone());
            ps.setString(4, rec.getStreet());
            ps.setString(5, rec.getCity());
            ps.setString(6, rec.getState());
            ps.setString(7, rec.getPincode());
            return ps.executeUpdate() > 0;
        } catch (SQLException e) {
            e.printStackTrace();
            return false;
        }
    }

    public List<Recipient> getAllRecipients() {
        List<Recipient> list = new ArrayList<>();
        String sql = "SELECT r.*, COUNT(d.dep_name) as dep_count FROM RECIPIENT r " +
                     "LEFT JOIN DEPENDENT d ON r.recipient_id = d.recipient_id " +
                     "GROUP BY r.recipient_id " +
                     "ORDER BY r.recipient_id DESC";
        try (Connection conn = DBConnection.getConnection();
             Statement stmt = conn.createStatement();
             ResultSet rs = stmt.executeQuery(sql)) {
            while (rs.next()) {
                Recipient rec = mapResultSetToRecipient(rs);
                rec.setDependentCount(rs.getInt("dep_count"));
                list.add(rec);
            }
        } catch (SQLException e) {
            e.printStackTrace();
        }
        return list;
    }

    public Recipient getRecipientById(int recipientId) {
        String sql = "SELECT * FROM RECIPIENT WHERE recipient_id = ?";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, recipientId);
            try (ResultSet rs = ps.executeQuery()) {
                if (rs.next()) {
                    return mapResultSetToRecipient(rs);
                }
            }
        } catch (SQLException e) {
            e.printStackTrace();
        }
        return null;
    }

    public boolean updateRecipient(Recipient rec) {
        String sql = "UPDATE RECIPIENT SET delivery_id=?, recipient_name=?, phone=?, street=?, city=?, state=?, pincode=? WHERE recipient_id=?";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            if (rec.getDeliveryId() == null) {
                ps.setNull(1, Types.INTEGER);
            } else {
                ps.setInt(1, rec.getDeliveryId());
            }
            ps.setString(2, rec.getRecipientName());
            ps.setString(3, rec.getPhone());
            ps.setString(4, rec.getStreet());
            ps.setString(5, rec.getCity());
            ps.setString(6, rec.getState());
            ps.setString(7, rec.getPincode());
            ps.setInt(8, rec.getRecipientId());
            return ps.executeUpdate() > 0;
        } catch (SQLException e) {
            e.printStackTrace();
            return false;
        }
    }

    public boolean deleteRecipient(int recipientId) {
        String sql = "DELETE FROM RECIPIENT WHERE recipient_id = ?";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, recipientId);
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
     * Report: Recipients with Number of Dependents
     */
    public Map<String, Integer> getRecipientsWithDependentsCount() {
        Map<String, Integer> map = new HashMap<>();
        String sql = "SELECT r.recipient_name, COUNT(d.dep_name) AS no_of_dependents " +
                     "FROM RECIPIENT r " +
                     "LEFT JOIN DEPENDENT d ON r.recipient_id = d.recipient_id " +
                     "GROUP BY r.recipient_name";
        try (Connection conn = DBConnection.getConnection();
             Statement stmt = conn.createStatement();
             ResultSet rs = stmt.executeQuery(sql)) {
            while (rs.next()) {
                map.put(rs.getString("recipient_name"), rs.getInt("no_of_dependents"));
            }
        } catch (SQLException e) {
            e.printStackTrace();
        }
        return map;
    }

    private Recipient mapResultSetToRecipient(ResultSet rs) throws SQLException {
        return new Recipient(
            rs.getInt("recipient_id"),
            rs.getObject("delivery_id") != null ? rs.getInt("delivery_id") : null,
            rs.getString("recipient_name"),
            rs.getString("phone"),
            rs.getString("street"),
            rs.getString("city"),
            rs.getString("state"),
            rs.getString("pincode")
        );
    }
}
