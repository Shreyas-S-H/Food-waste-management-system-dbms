package model;

import java.io.Serializable;

public class DeliveryAgent implements Serializable {
    private static final long serialVersionUID = 1L;

    private int agentId;
    private String agentName;
    private String phone;
    private String vehicleNo;
    private String licenseNo;

    public DeliveryAgent() {}

    public DeliveryAgent(int agentId, String agentName, String phone, String vehicleNo, String licenseNo) {
        this.agentId = agentId;
        this.agentName = agentName;
        this.phone = phone;
        this.vehicleNo = vehicleNo;
        this.licenseNo = licenseNo;
    }

    // Getters and Setters
    public int getAgentId() { return agentId; }
    public void setAgentId(int agentId) { this.agentId = agentId; }

    public String getAgentName() { return agentName; }
    public void setAgentName(String agentName) { this.agentName = agentName; }

    public String getPhone() { return phone; }
    public void setPhone(String phone) { this.phone = phone; }

    public String getVehicleNo() { return vehicleNo; }
    public void setVehicleNo(String vehicleNo) { this.vehicleNo = vehicleNo; }

    public String getLicenseNo() { return licenseNo; }
    public void setLicenseNo(String licenseNo) { this.licenseNo = licenseNo; }
}
