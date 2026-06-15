package model;

import java.io.Serializable;

public class Donor implements Serializable {
    private static final long serialVersionUID = 1L;

    private int donorId;
    private String donorName;
    private String donorType;
    private String phone;
    private String email;
    private String street;
    private String city;
    private String state;
    private String pincode;

    public Donor() {}

    public Donor(int donorId, String donorName, String donorType, String phone, String email, 
                 String street, String city, String state, String pincode) {
        this.donorId = donorId;
        this.donorName = donorName;
        this.donorType = donorType;
        this.phone = phone;
        this.email = email;
        this.street = street;
        this.city = city;
        this.state = state;
        this.pincode = pincode;
    }

    // Getters and Setters
    public int getDonorId() { return donorId; }
    public void setDonorId(int donorId) { this.donorId = donorId; }

    public String getDonorName() { return donorName; }
    public void setDonorName(String donorName) { this.donorName = donorName; }

    public String getDonorType() { return donorType; }
    public void setDonorType(String donorType) { this.donorType = donorType; }

    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getStreet() { return street; }
    public void setStreet(String street) { this.street = street; }

    public String getCity() { return city; }
    public void setCity(String city) { this.city = city; }

    public String getState() { return state; }
    public void setState(String state) { this.state = state; }

    public String getPincode() { return pincode; }
    public void setPincode(String pincode) { this.pincode = pincode; }
}
