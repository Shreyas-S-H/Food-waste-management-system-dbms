package model;

import java.io.Serializable;
import java.sql.Timestamp;

public class FoodDonation implements Serializable {
    private static final long serialVersionUID = 1L;

    private int donationId;
    private int donorId;
    private Integer ngoId; // Nullable
    private String foodName;
    private double quantity;
    private String unit;
    private Timestamp preparedOn;
    private Timestamp expiryDatetime;
    private String status; // Available, Accepted, Picked Up, Delivered
    private String notes;

    // Helper properties for UI reports joining
    private String donorName;
    private String ngoName;

    public FoodDonation() {}

    public FoodDonation(int donationId, int donorId, Integer ngoId, String foodName, 
                        double quantity, String unit, Timestamp preparedOn, 
                        Timestamp expiryDatetime, String status, String notes) {
        this.donationId = donationId;
        this.donorId = donorId;
        this.ngoId = ngoId;
        this.foodName = foodName;
        this.quantity = quantity;
        this.unit = unit;
        this.preparedOn = preparedOn;
        this.expiryDatetime = expiryDatetime;
        this.status = status;
        this.notes = notes;
    }

    // Getters and Setters
    public int getDonationId() { return donationId; }
    public void setDonationId(int donationId) { this.donationId = donationId; }

    public int getDonorId() { return donorId; }
    public void setDonorId(int donorId) { this.donorId = donorId; }

    public Integer getNgoId() { return ngoId; }
    public void setNgoId(Integer ngoId) { this.ngoId = ngoId; }

    public String getFoodName() { return foodName; }
    public void setFoodName(String foodName) { this.foodName = foodName; }

    public double getQuantity() { return quantity; }
    public void setQuantity(double quantity) { this.quantity = quantity; }

    public String getUnit() { return unit; }
    public void setUnit(String unit) { this.unit = unit; }

    public Timestamp getPreparedOn() { return preparedOn; }
    public void setPreparedOn(Timestamp preparedOn) { this.preparedOn = preparedOn; }

    public Timestamp getExpiryDatetime() { return expiryDatetime; }
    public void setExpiryDatetime(Timestamp expiryDatetime) { this.expiryDatetime = expiryDatetime; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getNotes() { return notes; }
    public void setNotes(String notes) { this.notes = notes; }

    public String getDonorName() { return donorName; }
    public void setDonorName(String donorName) { this.donorName = donorName; }

    public String getNgoName() { return ngoName; }
    public void setNgoName(String ngoName) { this.ngoName = ngoName; }
}
