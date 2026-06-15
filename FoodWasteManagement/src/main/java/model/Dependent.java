package model;

import java.io.Serializable;
import java.sql.Date;

public class Dependent implements Serializable {
    private static final long serialVersionUID = 1L;

    private int recipientId;
    private String depName;
    private int age;
    private String sex;
    private Date birthDate;

    public Dependent() {}

    public Dependent(int recipientId, String depName, int age, String sex, Date birthDate) {
        this.recipientId = recipientId;
        this.depName = depName;
        this.age = age;
        this.sex = sex;
        this.birthDate = birthDate;
    }

    // Getters and Setters
    public int getRecipientId() { return recipientId; }
    public void setRecipientId(int recipientId) { this.recipientId = recipientId; }

    public String getDepName() { return depName; }
    public void setDepName(String depName) { this.depName = depName; }

    public int getAge() { return age; }
    public void setAge(int age) { this.age = age; }

    public String getSex() { return sex; }
    public void setSex(String sex) { this.sex = sex; }

    public Date getBirthDate() { return birthDate; }
    public void setBirthDate(Date birthDate) { this.birthDate = birthDate; }
}
