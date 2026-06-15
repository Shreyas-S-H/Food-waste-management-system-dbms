package model;

import java.io.Serializable;

public class Recipient implements Serializable {
    private static final long serialVersionUID = 1L;

    private int recipientId;
    private Integer deliveryId; // Nullable
    private String recipientName;
    private String phone;
    private String street;
    private String city;
    private String state;
    private String pincode;

    // Join helper
    private int dependentCount;

    public Recipient() {}

    public Recipient(int recipientId, Integer deliveryId, String recipientName, String phone, 
                     String street, String city, String state, String pincode) {
        this.recipientId = recipientId;
        this.deliveryId = deliveryId;
        this.recipientName = recipientName;
        this.phone = phone;
        this.street = street;
        this.city = city;
        this.state = state;
        this.pincode = pincode;
    }

    // Getters and Setters
    public int getRecipientId() { return recipientId; }
    public void setRecipientId(int recipientId) { this.recipientId = recipientId; }

    public Integer getDeliveryId() { return deliveryId; }
    public void setDeliveryId(Integer deliveryId) { this.deliveryId = deliveryId; }

    public String getRecipientName() { return recipientName; }
    public void setRecipientName(String recipientName) { this.recipientName = recipientName; }

    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }

    public String getStreet() { return street; }
    public void setStreet(String street) { this.street = street; }

    public String getCity() { return city; }
    public void setCity(String city) { this.city = city; }

    public String getState() { return state; }
    public void setState(String state) { this.state = state; }

    public String getPincode() { return pincode; }
    public void setPincode(String pincode) { this.pincode = pincode; }

    public int getDependentCount() { return dependentCount; }
    public void setDependentCount(int dependentCount) { this.dependentCount = dependentCount; }
}
