function notFoundApiHandler(req, res) {
  res.status(404).json({
    success: false,
    message: `API endpoint not found: ${req.method} ${req.originalUrl}`
  });
}

function errorHandler(err, req, res, _next) {
  console.error("[AUREVIA Error]", err);

  const statusCode = err.statusCode || 500;
  const isApi = req.originalUrl.startsWith("/api/");

  if (isApi) {
    return res.status(statusCode).json({
      success: false,
      message:
        statusCode >= 500 && process.env.NODE_ENV === "production"
          ? "Something went wrong on our end. Please try again shortly."
          : err.message || "Internal server error"
    });
  }

  return res.status(statusCode).send(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="robots" content="noindex, nofollow" />
  <title>Error ${statusCode} | AUREVIA</title>
  <link rel="stylesheet" href="/css/tailwind.css" />
</head>
<body class="min-h-screen bg-cream-50 flex items-center justify-center p-6 text-plum-800">
  <div class="max-w-md w-full rounded-3xl border border-blush-200 bg-white p-8 text-center shadow-soft">
    <img src="/assets/images/av-logo.svg" alt="AUREVIA Logo" class="mx-auto mb-5 h-16 w-16" />
    <h1 class="font-serif text-4xl font-semibold text-plum-900">Oops! ${statusCode}</h1>
    <p class="mt-3 text-sm text-plum-700/80">We couldn't complete your request right now. Please head back to our beauty store.</p>
    <a href="/" class="btn-primary mt-6">Return to Home</a>
  </div>
</body>
</html>`);
}

module.exports = { notFoundApiHandler, errorHandler };
