package dao;

import model.Donor;
import util.DBConnection;

import java.sql.*;
import java.util.ArrayList;
import java.util.List;

public class DonorDAO {

    public boolean registerDonor(Donor donor) {
        String sql = "INSERT INTO DONOR (donor_name, donor_type, phone, email, street, city, state, pincode) VALUES (?, ?, ?, ?, ?, ?, ?, ?)";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, donor.getDonorName());
            ps.setString(2, donor.getDonorType());
            ps.setString(3, donor.getPhone());
            ps.setString(4, donor.getEmail());
            ps.setString(5, donor.getStreet());
            ps.setString(6, donor.getCity());
            ps.setString(7, donor.getState());
            ps.setString(8, donor.getPincode());
            return ps.executeUpdate() > 0;
        } catch (SQLException e) {
            e.printStackTrace();
            return false;
        }
    }

    public Donor loginDonor(String email, String phone) {
        String sql = "SELECT * FROM DONOR WHERE email = ? AND phone = ?";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, email);
            ps.setString(2, phone); // Simple login strategy for demo: email & phone combo
            try (ResultSet rs = ps.executeQuery()) {
                if (rs.next()) {
                    return mapResultSetToDonor(rs);
                }
            }
        } catch (SQLException e) {
            e.printStackTrace();
        }
        return null;
    }

    public Donor getDonorById(int donorId) {
        String sql = "SELECT * FROM DONOR WHERE donor_id = ?";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, donorId);
            try (ResultSet rs = ps.executeQuery()) {
                if (rs.next()) {
                    return mapResultSetToDonor(rs);
                }
            }
        } catch (SQLException e) {
            e.printStackTrace();
        }
        return null;
    }

    public List<Donor> getAllDonors() {
        List<Donor> list = new ArrayList<>();
        String sql = "SELECT * FROM DONOR ORDER BY donor_id DESC";
        try (Connection conn = DBConnection.getConnection();
             Statement stmt = conn.createStatement();
             ResultSet rs = stmt.executeQuery(sql)) {
            while (rs.next()) {
                list.add(mapResultSetToDonor(rs));
            }
        } catch (SQLException e) {
            e.printStackTrace();
        }
        return list;
    }

    public boolean updateDonor(Donor donor) {
        String sql = "UPDATE DONOR SET donor_name=?, donor_type=?, phone=?, email=?, street=?, city=?, state=?, pincode=? WHERE donor_id=?";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setString(1, donor.getDonorName());
            ps.setString(2, donor.getDonorType());
            ps.setString(3, donor.getPhone());
            ps.setString(4, donor.getEmail());
            ps.setString(5, donor.getStreet());
            ps.setString(6, donor.getCity());
            ps.setString(7, donor.getState());
            ps.setString(8, donor.getPincode());
            ps.setInt(9, donor.getDonorId());
            return ps.executeUpdate() > 0;
        } catch (SQLException e) {
            e.printStackTrace();
            return false;
        }
    }

    public boolean deleteDonor(int donorId) {
        String sql = "DELETE FROM DONOR WHERE donor_id = ?";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, donorId);
            return ps.executeUpdate() > 0;
        } catch (SQLException e) {
            e.printStackTrace();
            return false;
        }
    }

    private Donor mapResultSetToDonor(ResultSet rs) throws SQLException {
        return new Donor(
                rs.getInt("donor_id"),
                rs.getString("donor_name"),
                rs.getString("donor_type"),
                rs.getString("phone"),
                rs.getString("email"),
                rs.getString("street"),
                rs.getString("city"),
                rs.getString("state"),
                rs.getString("pincode")
        );
    }
}
