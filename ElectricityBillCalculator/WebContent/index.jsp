<%@ page language="java" contentType="text/html; charset=UTF-8" pageEncoding="UTF-8"%>
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>Electricity Bill Calculator</title>

<!-- Bootstrap 5 CSS -->
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/twitter-bootstrap/5.3.3/css/bootstrap.min.css">
<!-- Bootstrap Icons -->
<link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/bootstrap-icons/1.11.3/font/bootstrap-icons.min.css">
<link rel="stylesheet" href="css/style.css">
</head>
<body>

    <nav class="navbar navbar-dark app-navbar">
        <div class="container">
            <span class="navbar-brand mb-0 h1">
                <i class="bi bi-lightning-charge-fill"></i>
                Electricity Bill Calculator
            </span>
        </div>
    </nav>

    <main class="container py-5">
        <div class="row justify-content-center">
            <div class="col-lg-9">

                <div class="row g-4">
                    <!-- Input card -->
                    <div class="col-md-5">
                        <div class="card shadow-sm h-100">
                            <div class="card-body">
                                <h5 class="card-title mb-3">Consumption Details</h5>

                                <div class="mb-3">
                                    <label for="consumerName" class="form-label">Consumer Name</label>
                                    <input type="text" class="form-control" id="consumerName"
                                           placeholder="e.g. Rahul Sharma">
                                </div>

                                <div class="mb-3">
                                    <label for="units" class="form-label">Units Consumed (kWh)</label>
                                    <input type="number" class="form-control" id="units" min="0" step="1"
                                           placeholder="e.g. 180">
                                    <div id="unitsError" class="form-text text-danger d-none">
                                        Please enter a valid, non-negative number of units.
                                    </div>
                                </div>

                                <button type="button" id="calculateBtn" class="btn btn-primary w-100">
                                    <i class="bi bi-calculator"></i> Calculate Bill
                                </button>
                                <button type="button" id="resetBtn" class="btn btn-outline-secondary w-100 mt-2">
                                    Reset
                                </button>

                                <hr>
                                <p class="small text-muted mb-1"><strong>Tariff Slabs</strong></p>
                                <ul class="small text-muted ps-3 mb-0">
                                    <li>First 50 units &mdash; Rs. 3.50 / unit</li>
                                    <li>Next 100 units (51&ndash;150) &mdash; Rs. 4.00 / unit</li>
                                    <li>Next 100 units (151&ndash;250) &mdash; Rs. 5.20 / unit</li>
                                    <li>Above 250 units &mdash; Rs. 6.50 / unit</li>
                                </ul>
                            </div>
                        </div>
                    </div>

                    <!-- Result card -->
                    <div class="col-md-7">
                        <div class="card shadow-sm h-100">
                            <div class="card-body">
                                <h5 class="card-title mb-3">Bill Summary</h5>

                                <div id="emptyState" class="text-center text-muted py-5">
                                    <i class="bi bi-receipt fs-1 d-block mb-2"></i>
                                    Enter units and click <strong>Calculate Bill</strong> to see the breakdown.
                                </div>

                                <div id="resultState" class="d-none">
                                    <div class="d-flex justify-content-between align-items-center mb-2">
                                        <span class="text-muted">Consumer</span>
                                        <strong id="outConsumer">-</strong>
                                    </div>
                                    <div class="d-flex justify-content-between align-items-center mb-3">
                                        <span class="text-muted">Units Consumed</span>
                                        <strong id="outUnits">-</strong>
                                    </div>

                                    <table class="table table-sm table-bordered align-middle">
                                        <thead class="table-light">
                                            <tr>
                                                <th>Slab</th>
                                                <th class="text-end">Units</th>
                                                <th class="text-end">Rate</th>
                                                <th class="text-end">Amount</th>
                                            </tr>
                                        </thead>
                                        <tbody id="slabTableBody">
                                        </tbody>
                                    </table>

                                    <div class="total-box d-flex justify-content-between align-items-center p-3 rounded">
                                        <span>Total Payable Amount</span>
                                        <span class="fs-4 fw-bold" id="outTotal">Rs. 0.00</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    </main>

    <footer class="text-center text-muted small py-4">
        Electricity Bill Calculator &middot; Servlet + JSP + Bootstrap + jQuery
    </footer>

    <!-- jQuery -->
    <script src="https://cdnjs.cloudflare.com/ajax/libs/jquery/3.7.1/jquery.min.js"></script>
    <!-- Bootstrap JS Bundle -->
    <script src="https://cdnjs.cloudflare.com/ajax/libs/twitter-bootstrap/5.3.3/js/bootstrap.bundle.min.js"></script>
    <script src="js/script.js"></script>
</body>
</html>
