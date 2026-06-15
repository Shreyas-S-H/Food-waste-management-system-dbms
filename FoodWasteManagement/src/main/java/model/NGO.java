package model;

import java.io.Serializable;

public class NGO implements Serializable {
    private static final long serialVersionUID = 1L;

    private int ngoId;
    private String ngoName;
    private String phone;
    private String email;
    private String street;
    private String city;
    private String state;
    private String pincode;

    public NGO() {}

    public NGO(int ngoId, String ngoName, String phone, String email, 
               String street, String city, String state, String pincode) {
        this.ngoId = ngoId;
        this.ngoName = ngoName;
        this.phone = phone;
        this.email = email;
        this.street = street;
        this.city = city;
        this.state = state;
        this.pincode = pincode;
    }

    // Getters and Setters
    public int getNgoId() { return ngoId; }
    public void setNgoId(int ngoId) { this.ngoId = ngoId; }

    public String getNgoName() { return ngoName; }
    public void setNgoName(String ngoName) { this.ngoName = ngoName; }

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
