package com.billing;

import java.io.IOException;
import java.io.PrintWriter;

import javax.servlet.ServletException;
import javax.servlet.annotation.WebServlet;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletRequest;
import javax.servlet.http.HttpServletResponse;

/**
 * CalculateBillServlet
 * ---------------------
 * Accepts the number of consumed units via an AJAX (jQuery) POST request
 * and returns a JSON breakdown of the electricity bill based on the
 * following slab structure:
 *
 *   0   - 50   units  : Rs 3.50 / unit
 *   51  - 150  units  : Rs 4.00 / unit  (next 100 units)
 *   151 - 250  units  : Rs 5.20 / unit  (next 100 units)
 *   251 and above     : Rs 6.50 / unit
 *
 * The response is plain JSON (no external library needed) so it can be
 * consumed directly by jQuery's $.ajax() success handler and rendered
 * into the page without a full page reload.
 */
@WebServlet("/calculateBill")
public class CalculateBillServlet extends HttpServlet {

    private static final double SLAB1_RATE = 3.50; // 0 - 50
    private static final double SLAB2_RATE = 4.00; // 51 - 150
    private static final double SLAB3_RATE = 5.20; // 151 - 250
    private static final double SLAB4_RATE = 6.50; // 251+

    private static final int SLAB1_LIMIT = 50;
    private static final int SLAB2_LIMIT = 150;
    private static final int SLAB3_LIMIT = 250;

    @Override
    protected void doPost(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {
        process(request, response);
    }

    @Override
    protected void doGet(HttpServletRequest request, HttpServletResponse response)
            throws ServletException, IOException {
        process(request, response);
    }

    private void process(HttpServletRequest request, HttpServletResponse response)
            throws IOException {

        response.setContentType("application/json");
        response.setCharacterEncoding("UTF-8");
        PrintWriter out = response.getWriter();

        String unitsParam = request.getParameter("units");
        String nameParam = request.getParameter("consumerName");
        String consumerName = (nameParam == null || nameParam.trim().isEmpty())
                ? "Consumer" : nameParam.trim();

        double units;
        try {
            units = Double.parseDouble(unitsParam);
            if (units < 0) throw new NumberFormatException("negative");
        } catch (NumberFormatException | NullPointerException e) {
            response.setStatus(HttpServletResponse.SC_BAD_REQUEST);
            out.write("{\"error\":\"Please enter a valid, non-negative number of units.\"}");
            out.flush();
            return;
        }

        // Slab-wise breakdown
        double slab1Units = 0, slab2Units = 0, slab3Units = 0, slab4Units = 0;
        double slab1Amt = 0, slab2Amt = 0, slab3Amt = 0, slab4Amt = 0;

        if (units <= SLAB1_LIMIT) {
            slab1Units = units;
        } else if (units <= SLAB2_LIMIT) {
            slab1Units = SLAB1_LIMIT;
            slab2Units = units - SLAB1_LIMIT;
        } else if (units <= SLAB3_LIMIT) {
            slab1Units = SLAB1_LIMIT;
            slab2Units = SLAB2_LIMIT - SLAB1_LIMIT;
            slab3Units = units - SLAB2_LIMIT;
        } else {
            slab1Units = SLAB1_LIMIT;
            slab2Units = SLAB2_LIMIT - SLAB1_LIMIT;
            slab3Units = SLAB3_LIMIT - SLAB2_LIMIT;
            slab4Units = units - SLAB3_LIMIT;
        }

        slab1Amt = slab1Units * SLAB1_RATE;
        slab2Amt = slab2Units * SLAB2_RATE;
        slab3Amt = slab3Units * SLAB3_RATE;
        slab4Amt = slab4Units * SLAB4_RATE;

        double totalAmount = slab1Amt + slab2Amt + slab3Amt + slab4Amt;

        // Build JSON manually to avoid requiring an external JSON library
        StringBuilder json = new StringBuilder();
        json.append("{");
        json.append("\"consumerName\":\"").append(escape(consumerName)).append("\",");
        json.append("\"units\":").append(units).append(",");
        json.append("\"slab1Units\":").append(slab1Units).append(",");
        json.append("\"slab1Rate\":").append(SLAB1_RATE).append(",");
        json.append("\"slab1Amt\":").append(round2(slab1Amt)).append(",");
        json.append("\"slab2Units\":").append(slab2Units).append(",");
        json.append("\"slab2Rate\":").append(SLAB2_RATE).append(",");
        json.append("\"slab2Amt\":").append(round2(slab2Amt)).append(",");
        json.append("\"slab3Units\":").append(slab3Units).append(",");
        json.append("\"slab3Rate\":").append(SLAB3_RATE).append(",");
        json.append("\"slab3Amt\":").append(round2(slab3Amt)).append(",");
        json.append("\"slab4Units\":").append(slab4Units).append(",");
        json.append("\"slab4Rate\":").append(SLAB4_RATE).append(",");
        json.append("\"slab4Amt\":").append(round2(slab4Amt)).append(",");
        json.append("\"totalAmount\":").append(round2(totalAmount));
        json.append("}");

        out.write(json.toString());
        out.flush();
    }

    private double round2(double val) {
        return Math.round(val * 100.0) / 100.0;
    }

    private String escape(String s) {
        return s.replace("\\", "\\\\").replace("\"", "\\\"");
    }
}
