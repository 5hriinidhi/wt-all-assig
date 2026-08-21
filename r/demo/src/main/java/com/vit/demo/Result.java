package com.vit.demo;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;

@Entity
public class Result {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private String studentName;
    private String prn;

    private double sub1Mse;
    private double sub1Ese;
    private double sub2Mse;
    private double sub2Ese;
    private double sub3Mse;
    private double sub3Ese;
    private double sub4Mse;
    private double sub4Ese;

    private double totalMarks;
    private double percentage;
    private String grade;
    private String resultStatus;

    public Result() {}

    public void calculateResults() {
        double sub1Total = sub1Mse + sub1Ese;
        double sub2Total = sub2Mse + sub2Ese;
        double sub3Total = sub3Mse + sub3Ese;
        double sub4Total = sub4Mse + sub4Ese;

        this.totalMarks = sub1Total + sub2Total + sub3Total + sub4Total;
        this.percentage = (this.totalMarks / 400.0) * 100.0;

        boolean passedAll = (sub1Total >= 40) && (sub2Total >= 40) && (sub3Total >= 40) && (sub4Total >= 40);

        if (!passedAll || this.percentage < 40) {
            this.resultStatus = "FAIL";
            this.grade = "F";
        } else {
            this.resultStatus = "PASS";
            if (this.percentage >= 90) this.grade = "A+";
            else if (this.percentage >= 80) this.grade = "A";
            else if (this.percentage >= 70) this.grade = "B";
            else if (this.percentage >= 60) this.grade = "C";
            else this.grade = "D";
        }
    }

    public Long getId() { return id; }
    public String getStudentName() { return studentName; }
    public void setStudentName(String studentName) { this.studentName = studentName; }
    public String getPrn() { return prn; }
    public void setPrn(String prn) { this.prn = prn; }

    public double getSub1Mse() { return sub1Mse; }
    public void setSub1Mse(double sub1Mse) { this.sub1Mse = sub1Mse; }
    public double getSub1Ese() { return sub1Ese; }
    public void setSub1Ese(double sub1Ese) { this.sub1Ese = sub1Ese; }

    public double getSub2Mse() { return sub2Mse; }
    public void setSub2Mse(double sub2Mse) { this.sub2Mse = sub2Mse; }
    public double getSub2Ese() { return sub2Ese; }
    public void setSub2Ese(double sub2Ese) { this.sub2Ese = sub2Ese; }

    public double getSub3Mse() { return sub3Mse; }
    public void setSub3Mse(double sub3Mse) { this.sub3Mse = sub3Mse; }
    public double getSub3Ese() { return sub3Ese; }
    public void setSub3Ese(double sub3Ese) { this.sub3Ese = sub3Ese; }

    public double getSub4Mse() { return sub4Mse; }
    public void setSub4Mse(double sub4Mse) { this.sub4Mse = sub4Mse; }
    public double getSub4Ese() { return sub4Ese; }
    public void setSub4Ese(double sub4Ese) { this.sub4Ese = sub4Ese; }

    public double getTotalMarks() { return totalMarks; }
    public double getPercentage() { return percentage; }
    public String getGrade() { return grade; }
    public String getResultStatus() { return resultStatus; }
}