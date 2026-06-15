package dao;

import model.DeliveryAgent;
import util.DBConnection;

import java.sql.*;
import java.util.ArrayList;
import java.util.List;

public class DeliveryAgentDAO {

    public boolean registerAgent(DeliveryAgent agent) {
        String sql = "INSERT INTO DELIVERY_AGENT (agent_name, phone, vehicle_no, license_no) VALUES (?, ?, ?, ?)";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, agent.getAgentName());
            ps.setString(2, agent.getPhone());
            ps.setString(3, agent.getVehicleNo());
            ps.setString(4, agent.getLicenseNo());
            return ps.executeUpdate() > 0;
        } catch (SQLException e) {
            e.printStackTrace();
            return false;
        }
    }

    public DeliveryAgent loginAgent(String phone, String licenseNo) {
        String sql = "SELECT * FROM DELIVERY_AGENT WHERE phone = ? AND license_no = ?";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, phone);
            ps.setString(2, licenseNo);
            try (ResultSet rs = ps.executeQuery()) {
                if (rs.next()) {
                    return mapResultSetToAgent(rs);
                }
            }
        } catch (SQLException e) {
            e.printStackTrace();
        }
        return null;
    }

    public DeliveryAgent getAgentById(int agentId) {
        String sql = "SELECT * FROM DELIVERY_AGENT WHERE agent_id = ?";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, agentId);
            try (ResultSet rs = ps.executeQuery()) {
                if (rs.next()) {
                    return mapResultSetToAgent(rs);
                }
            }
        } catch (SQLException e) {
            e.printStackTrace();
        }
        return null;
    }

    public List<DeliveryAgent> getAllAgents() {
        List<DeliveryAgent> list = new ArrayList<>();
        String sql = "SELECT * FROM DELIVERY_AGENT ORDER BY agent_id DESC";
        try (Connection conn = DBConnection.getConnection();
             Statement stmt = conn.createStatement();
             ResultSet rs = stmt.executeQuery(sql)) {
            while (rs.next()) {
                list.add(mapResultSetToAgent(rs));
            }
        } catch (SQLException e) {
            e.printStackTrace();
        }
        return list;
    }

    public boolean updateAgent(DeliveryAgent agent) {
        String sql = "UPDATE DELIVERY_AGENT SET agent_name=?, phone=?, vehicle_no=?, license_no=? WHERE agent_id=?";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, agent.getAgentName());
            ps.setString(2, agent.getPhone());
            ps.setString(3, agent.getVehicleNo());
            ps.setString(4, agent.getLicenseNo());
            ps.setInt(5, agent.getAgentId());
            return ps.executeUpdate() > 0;
        } catch (SQLException e) {
            e.printStackTrace();
            return false;
        }
    }

    public boolean deleteAgent(int agentId) {
        String sql = "DELETE FROM DELIVERY_AGENT WHERE agent_id = ?";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, agentId);
            return ps.executeUpdate() > 0;
        } catch (SQLException e) {
            e.printStackTrace();
            return false;
        }
    }

    private DeliveryAgent mapResultSetToAgent(ResultSet rs) throws SQLException {
        return new DeliveryAgent(
                rs.getInt("agent_id"),
                rs.getString("agent_name"),
                rs.getString("phone"),
                rs.getString("vehicle_no"),
                rs.getString("license_no")
        );
    }
}
