package dao;

import model.Delivery;
import util.DBConnection;

import java.sql.*;
import java.util.ArrayList;
import java.util.List;

public class DeliveryDAO {

    public boolean createDelivery(int donationId, int agentId) {
        String sql = "INSERT INTO DELIVERY (donation_id, agent_id, status) VALUES (?, ?, 'Pending')";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, donationId);
            ps.setInt(2, agentId);
            return ps.executeUpdate() > 0;
        } catch (SQLException e) {
            e.printStackTrace();
            return false;
        }
    }

    public List<Delivery> getAllDeliveries() {
        List<Delivery> list = new ArrayList<>();
        String sql = "SELECT del.*, da.agent_name, fd.food_name, fd.quantity, fd.unit, n.ngo_name " +
                     "FROM DELIVERY del " +
                     "LEFT JOIN DELIVERY_AGENT da ON del.agent_id = da.agent_id " +
                     "JOIN FOOD_DONATION fd ON del.donation_id = fd.donation_id " +
                     "LEFT JOIN NGO n ON fd.ngo_id = n.ngo_id " +
                     "ORDER BY del.delivery_id DESC";
        try (Connection conn = DBConnection.getConnection();
             Statement stmt = conn.createStatement();
             ResultSet rs = stmt.executeQuery(sql)) {
            while (rs.next()) {
                list.add(mapResultSetToDelivery(rs));
            }
        } catch (SQLException e) {
            e.printStackTrace();
        }
        return list;
    }

    public List<Delivery> getDeliveriesByAgent(int agentId) {
        List<Delivery> list = new ArrayList<>();
        String sql = "SELECT del.*, da.agent_name, fd.food_name, fd.quantity, fd.unit, n.ngo_name " +
                     "FROM DELIVERY del " +
                     "LEFT JOIN DELIVERY_AGENT da ON del.agent_id = da.agent_id " +
                     "JOIN FOOD_DONATION fd ON del.donation_id = fd.donation_id " +
                     "LEFT JOIN NGO n ON fd.ngo_id = n.ngo_id " +
                     "WHERE del.agent_id = ? " +
                     "ORDER BY del.delivery_id DESC";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, agentId);
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    list.add(mapResultSetToDelivery(rs));
                }
            }
        } catch (SQLException e) {
            e.printStackTrace();
        }
        return list;
    }

    public boolean updateStatus(int deliveryId, String status) {
        String sql;
        if ("Picked Up".equals(status)) {
            sql = "UPDATE DELIVERY SET status = ?, pickup_datetime = CURRENT_TIMESTAMP WHERE delivery_id = ?";
        } else if ("Delivered".equals(status)) {
            sql = "UPDATE DELIVERY SET status = ?, delivered_datetime = CURRENT_TIMESTAMP WHERE delivery_id = ?";
        } else {
            sql = "UPDATE DELIVERY SET status = ? WHERE delivery_id = ?";
        }

        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, status);
            ps.setInt(2, deliveryId);
            
            // Also update the parent FOOD_DONATION table status for alignment
            boolean ok = ps.executeUpdate() > 0;
            if (ok) {
                // Find matching donation_id
                int donationId = getDonationIdByDeliveryId(deliveryId);
                if (donationId > 0) {
                    try (PreparedStatement ps2 = conn.prepareStatement("UPDATE FOOD_DONATION SET status = ? WHERE donation_id = ?")) {
                        ps2.setString(1, status);
                        ps2.setInt(2, donationId);
                        ps2.executeUpdate();
                    }
                }
            }
            return ok;
        } catch (SQLException e) {
            e.printStackTrace();
            return false;
        }
    }

    public boolean updateDelivery(Delivery del) {
        String sql = "UPDATE DELIVERY SET donation_id=?, agent_id=?, pickup_datetime=?, delivered_datetime=?, status=? WHERE delivery_id=?";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, del.getDonationId());
            ps.setInt(2, del.getAgentId());
            ps.setTimestamp(3, del.getPickupDatetime());
            ps.setTimestamp(4, del.getDeliveredDatetime());
            ps.setString(5, del.getStatus());
            ps.setInt(6, del.getDeliveryId());
            return ps.executeUpdate() > 0;
        } catch (SQLException e) {
            e.printStackTrace();
            return false;
        }
    }

    public boolean deleteDelivery(int deliveryId) {
        String sql = "DELETE FROM DELIVERY WHERE delivery_id = ?";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, deliveryId);
            return ps.executeUpdate() > 0;
        } catch (SQLException e) {
            e.printStackTrace();
            return false;
        }
    }

    private int getDonationIdByDeliveryId(int deliveryId) {
        String sql = "SELECT donation_id FROM DELIVERY WHERE delivery_id = ?";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, deliveryId);
            try (ResultSet rs = ps.executeQuery()) {
                if (rs.next()) return rs.getInt("donation_id");
            }
        } catch (SQLException e) {
            e.printStackTrace();
        }
        return 0;
    }

    // ==========================================
    // REQUIRED SQL REPORTS IMPLEMENTATIONS
    // ==========================================

    /**
     * Report: Delivery Report
     * Lists agent, NGO, food item, and delivery status
     */
    public List<DeliveryReportRow> getDeliveryReport() {
        List<DeliveryReportRow> list = new ArrayList<>();
        String sql = "SELECT del.delivery_id, da.agent_name, n.ngo_name, fd.food_name, del.status " +
                     "FROM DELIVERY del " +
                     "JOIN DELIVERY_AGENT da ON del.agent_id = da.agent_id " +
                     "JOIN FOOD_DONATION fd ON del.donation_id = fd.donation_id " +
                     "JOIN NGO n ON fd.ngo_id = n.ngo_id";
        try (Connection conn = DBConnection.getConnection();
             Statement stmt = conn.createStatement();
             ResultSet rs = stmt.executeQuery(sql)) {
            while (rs.next()) {
                list.add(new DeliveryReportRow(
                    rs.getInt("delivery_id"),
                    rs.getString("agent_name"),
                    rs.getString("ngo_name"),
                    rs.getString("food_name"),
                    rs.getString("status")
                ));
            }
        } catch (SQLException e) {
            e.printStackTrace();
        }
        return list;
    }

    public static class DeliveryReportRow {
        public int deliveryId;
        public String agentName;
        public String ngoName;
        public String foodName;
        public String status;

        public DeliveryReportRow(int deliveryId, String agentName, String ngoName, String foodName, String status) {
            this.deliveryId = deliveryId;
            this.agentName = agentName;
            this.ngoName = ngoName;
            this.foodName = foodName;
            this.status = status;
        }
    }

    private Delivery mapResultSetToDelivery(ResultSet rs) throws SQLException {
        Delivery del = new Delivery(
            rs.getInt("delivery_id"),
            rs.getInt("donation_id"),
            rs.getInt("agent_id"),
            rs.getTimestamp("pickup_datetime"),
            rs.getTimestamp("delivered_datetime"),
            rs.getString("status")
        );
        try { del.setAgentName(rs.getString("agent_name")); } catch (Exception e) {}
        try { del.setFoodName(rs.getString("food_name")); } catch (Exception e) {}
        try { del.setNgoName(rs.getString("ngo_name")); } catch (Exception e) {}
        try { del.setQuantity(rs.getDouble("quantity")); } catch (Exception e) {}
        try { del.setUnit(rs.getString("unit")); } catch (Exception e) {}
        return del;
    }
}
