package dao;

import model.NGO;
import util.DBConnection;

import java.sql.*;
import java.util.ArrayList;
import java.util.List;

public class NgoDAO {

    public boolean registerNgo(NGO ngo) {
        String sql = "INSERT INTO NGO (ngo_name, phone, email, street, city, state, pincode) VALUES (?, ?, ?, ?, ?, ?, ?)";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, ngo.getNgoName());
            ps.setString(2, ngo.getPhone());
            ps.setString(3, ngo.getEmail());
            ps.setString(4, ngo.getStreet());
            ps.setString(5, ngo.getCity());
            ps.setString(6, ngo.getState());
            ps.setString(7, ngo.getPincode());
            return ps.executeUpdate() > 0;
        } catch (SQLException e) {
            e.printStackTrace();
            return false;
        }
    }

    public NGO loginNgo(String email, String phone) {
        String sql = "SELECT * FROM NGO WHERE email = ? AND phone = ?";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, email);
            ps.setString(2, phone);
            try (ResultSet rs = ps.executeQuery()) {
                if (rs.next()) {
                    return mapResultSetToNgo(rs);
                }
            }
        } catch (SQLException e) {
            e.printStackTrace();
        }
        return null;
    }

    public NGO getNgoById(int ngoId) {
        String sql = "SELECT * FROM NGO WHERE ngo_id = ?";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, ngoId);
            try (ResultSet rs = ps.executeQuery()) {
                if (rs.next()) {
                    return mapResultSetToNgo(rs);
                }
            }
        } catch (SQLException e) {
            e.printStackTrace();
        }
        return null;
    }

    public List<NGO> getAllNgos() {
        List<NGO> list = new ArrayList<>();
        String sql = "SELECT * FROM NGO ORDER BY ngo_id DESC";
        try (Connection conn = DBConnection.getConnection();
             Statement stmt = conn.createStatement();
             ResultSet rs = stmt.executeQuery(sql)) {
            while (rs.next()) {
                list.add(mapResultSetToNgo(rs));
            }
        } catch (SQLException e) {
            e.printStackTrace();
        }
        return list;
    }

    public boolean updateNgo(NGO ngo) {
        String sql = "UPDATE NGO SET ngo_name=?, phone=?, email=?, street=?, city=?, state=?, pincode=? WHERE ngo_id=?";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, ngo.getNgoName());
            ps.setString(2, ngo.getPhone());
            ps.setString(3, ngo.getEmail());
            ps.setString(4, ngo.getStreet());
            ps.setString(5, ngo.getCity());
            ps.setString(6, ngo.getState());
            ps.setString(7, ngo.getPincode());
            ps.setInt(8, ngo.getNgoId());
            return ps.executeUpdate() > 0;
        } catch (SQLException e) {
            e.printStackTrace();
            return false;
        }
    }

    public boolean deleteNgo(int ngoId) {
        String sql = "DELETE FROM NGO WHERE ngo_id = ?";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, ngoId);
            return ps.executeUpdate() > 0;
        } catch (SQLException e) {
            e.printStackTrace();
            return false;
        }
    }

    private NGO mapResultSetToNgo(ResultSet rs) throws SQLException {
        return new NGO(
                rs.getInt("ngo_id"),
                rs.getString("ngo_name"),
                rs.getString("phone"),
                rs.getString("email"),
                rs.getString("street"),
                rs.getString("city"),
                rs.getString("state"),
                rs.getString("pincode")
        );
    }
}
