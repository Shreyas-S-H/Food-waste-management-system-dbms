package model;

import java.io.Serializable;
import java.sql.Timestamp;

public class Delivery implements Serializable {
    private static final long serialVersionUID = 1L;

    private int deliveryId;
    private int donationId;
    private int agentId;
    private Timestamp pickupDatetime;
    private Timestamp deliveredDatetime;
    private String status; // Pending, Picked Up, Delivered

    // Join helpers
    private String foodName;
    private String agentName;
    private String ngoName;
    private double quantity;
    private String unit;

    public Delivery() {}

    public Delivery(int deliveryId, int donationId, int agentId, 
                    Timestamp pickupDatetime, Timestamp deliveredDatetime, String status) {
        this.deliveryId = deliveryId;
        this.donationId = donationId;
        this.agentId = agentId;
        this.pickupDatetime = pickupDatetime;
        this.deliveredDatetime = deliveredDatetime;
        this.status = status;
    }

    // Getters and Setters
    public int getDeliveryId() { return deliveryId; }
    public void setDeliveryId(int deliveryId) { this.deliveryId = deliveryId; }

    public int getDonationId() { return donationId; }
    public void setDonationId(int donationId) { this.donationId = donationId; }

    public int getAgentId() { return agentId; }
    public void setAgentId(int agentId) { this.agentId = agentId; }

    public Timestamp getPickupDatetime() { return pickupDatetime; }
    public void setPickupDatetime(Timestamp pickupDatetime) { this.pickupDatetime = pickupDatetime; }

    public Timestamp getDeliveredDatetime() { return deliveredDatetime; }
    public void setDeliveredDatetime(Timestamp deliveredDatetime) { this.deliveredDatetime = deliveredDatetime; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getFoodName() { return foodName; }
    public void setFoodName(String foodName) { this.foodName = foodName; }

    public String getAgentName() { return agentName; }
    public void setAgentName(String agentName) { this.agentName = agentName; }

    public String getNgoName() { return ngoName; }
    public void setNgoName(String ngoName) { this.ngoName = ngoName; }

    public double getQuantity() { return quantity; }
    public void setQuantity(double quantity) { this.quantity = quantity; }

    public String getUnit() { return unit; }
    public void setUnit(String unit) { this.unit = unit; }
}
