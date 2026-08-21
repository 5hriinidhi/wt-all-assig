/**
 * script.js
 * ----------
 * Handles the client-side interactivity for the Electricity Bill Calculator.
 *
 * There are no React hooks in a plain JSP/Servlet stack, so the same idea
 * is reproduced with jQuery:
 *   - `billState`        acts like a piece of "state" holding the latest
 *                         calculation result returned by the servlet.
 *   - `renderResult()`   acts like a React "effect" — it runs every time
 *                         `billState` changes and re-renders the DOM to
 *                         match it.
 */

$(function () {

    // ---- "state" -------------------------------------------------------
    var billState = null; // holds the last successful calculation result

    // ---- helpers ---------------------------------------------------------
    function formatCurrency(value) {
        return "Rs. " + Number(value).toFixed(2);
    }

    function setState(newState) {
        billState = newState;
        renderResult(); // re-render whenever state changes (effect)
    }

    // ---- "effect": re-render the DOM whenever billState changes --------
    function renderResult() {
        if (!billState) {
            $("#resultState").addClass("d-none");
            $("#emptyState").removeClass("d-none");
            return;
        }

        $("#emptyState").addClass("d-none");
        $("#resultState").removeClass("d-none");

        $("#outConsumer").text(billState.consumerName);
        $("#outUnits").text(billState.units + " units");

        var rows = "";
        rows += buildRow("0 - 50 units", billState.slab1Units, billState.slab1Rate, billState.slab1Amt);
        rows += buildRow("51 - 150 units", billState.slab2Units, billState.slab2Rate, billState.slab2Amt);
        rows += buildRow("151 - 250 units", billState.slab3Units, billState.slab3Rate, billState.slab3Amt);
        rows += buildRow("Above 250 units", billState.slab4Units, billState.slab4Rate, billState.slab4Amt);

        $("#slabTableBody").html(rows);
        $("#outTotal").text(formatCurrency(billState.totalAmount));
    }

    function buildRow(label, units, rate, amt) {
        if (!units || units <= 0) {
            return ""; // skip slabs that weren't used
        }
        return "<tr>" +
            "<td>" + label + "</td>" +
            "<td class='text-end'>" + units + "</td>" +
            "<td class='text-end'>" + formatCurrency(rate) + "</td>" +
            "<td class='text-end'>" + formatCurrency(amt) + "</td>" +
            "</tr>";
    }

    // ---- validation --------------------------------------------------
    function isValidUnits(value) {
        return value !== "" && !isNaN(value) && Number(value) >= 0;
    }

    // ---- event handlers ------------------------------------------------
    $("#calculateBtn").on("click", function () {
        var units = $("#units").val().trim();
        var consumerName = $("#consumerName").val().trim();

        if (!isValidUnits(units)) {
            $("#unitsError").removeClass("d-none");
            $("#units").addClass("is-invalid");
            return;
        }
        $("#unitsError").addClass("d-none");
        $("#units").removeClass("is-invalid");

        var $btn = $(this);
        $btn.prop("disabled", true).html("<span class='spinner-border spinner-border-sm'></span> Calculating...");

        $.ajax({
            url: "calculateBill",
            method: "POST",
            data: {
                units: units,
                consumerName: consumerName
            },
            dataType: "json",
            success: function (data) {
                setState(data);
            },
            error: function (xhr) {
                var msg = "Something went wrong. Please try again.";
                try {
                    var parsed = JSON.parse(xhr.responseText);
                    if (parsed && parsed.error) msg = parsed.error;
                } catch (e) { /* ignore parse error */ }
                alert(msg);
            },
            complete: function () {
                $btn.prop("disabled", false).html("<i class='bi bi-calculator'></i> Calculate Bill");
            }
        });
    });

    // Allow pressing Enter inside the units field to trigger calculation
    $("#units").on("keypress", function (e) {
        if (e.which === 13) {
            $("#calculateBtn").click();
        }
    });

    $("#resetBtn").on("click", function () {
        $("#consumerName").val("");
        $("#units").val("");
        $("#unitsError").addClass("d-none");
        $("#units").removeClass("is-invalid");
        setState(null);
    });

    // initial render
    renderResult();
});
