package dao;

import model.Dependent;
import util.DBConnection;

import java.sql.*;
import java.util.ArrayList;
import java.util.List;

public class DependentDAO {

    public boolean addDependent(Dependent dep) {
        String sql = "INSERT INTO DEPENDENT (recipient_id, dep_name, age, sex, birth_date) VALUES (?, ?, ?, ?, ?)";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, dep.getRecipientId());
            ps.setString(2, dep.getDepName());
            ps.setInt(3, dep.getAge());
            ps.setString(4, dep.getSex());
            ps.setDate(5, dep.getBirthDate());
            return ps.executeUpdate() > 0;
        } catch (SQLException e) {
            e.printStackTrace();
            return false;
        }
    }

    public List<Dependent> getDependentsByRecipient(int recipientId) {
        List<Dependent> list = new ArrayList<>();
        String sql = "SELECT * FROM DEPENDENT WHERE recipient_id = ? ORDER BY dep_name";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, recipientId);
            try (ResultSet rs = ps.executeQuery()) {
                while (rs.next()) {
                    list.add(mapResultSetToDependent(rs));
                }
            }
        } catch (SQLException e) {
            e.printStackTrace();
        }
        return list;
    }

    public List<Dependent> getAllDependents() {
        List<Dependent> list = new ArrayList<>();
        String sql = "SELECT * FROM DEPENDENT ORDER BY recipient_id, dep_name";
        try (Connection conn = DBConnection.getConnection();
             Statement stmt = conn.createStatement();
             ResultSet rs = stmt.executeQuery(sql)) {
            while (rs.next()) {
                list.add(mapResultSetToDependent(rs));
            }
        } catch (SQLException e) {
            e.printStackTrace();
        }
        return list;
    }

    public boolean deleteDependent(int recipientId, String depName) {
        String sql = "DELETE FROM DEPENDENT WHERE recipient_id = ? AND dep_name = ?";
        try (Connection conn = DBConnection.getConnection();
             PreparedStatement ps = conn.prepareStatement(sql)) {
            ps.setInt(1, recipientId);
            ps.setString(2, depName);
            return ps.executeUpdate() > 0;
        } catch (SQLException e) {
            e.printStackTrace();
            return false;
        }
    }

    private Dependent mapResultSetToDependent(ResultSet rs) throws SQLException {
        return new Dependent(
                rs.getInt("recipient_id"),
                rs.getString("dep_name"),
                rs.getInt("age"),
                rs.getString("sex"),
                rs.getDate("birth_date")
        );
    }
}
