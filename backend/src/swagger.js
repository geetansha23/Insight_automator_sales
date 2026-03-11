export const swaggerDocument = {
  openapi: "3.0.0",
  info: {
    title: "Sales Insight Automator API",
    version: "1.0.0",
    description:
      "Upload a sales CSV or Excel file, receive an AI-generated executive summary by email. Built for Rabbitt AI.",
  },
  servers: [
    { url: "http://localhost:8000", description: "Local development" },
    { url: "https://your-backend.onrender.com", description: "Production (Render)" },
  ],
  paths: {
    "/health": {
      get: {
        tags: ["System"],
        summary: "Health check",
        responses: {
          200: {
            description: "Service is healthy",
            content: {
              "application/json": {
                example: { status: "ok", service: "sales-insight-automator" },
              },
            },
          },
        },
      },
    },
    "/api/analyze": {
      post: {
        tags: ["Analysis"],
        summary: "Analyze sales data and email the summary",
        description:
          "Accepts a .csv or .xlsx file and recipient email. Parses data, generates AI brief, sends via email.\n\n**Rate limit:** 5 requests per minute per IP.",
        requestBody: {
          required: true,
          content: {
            "multipart/form-data": {
              schema: {
                type: "object",
                required: ["file", "email"],
                properties: {
                  file: {
                    type: "string",
                    format: "binary",
                    description: "Sales data file (.csv or .xlsx, max 5 MB)",
                  },
                  email: {
                    type: "string",
                    format: "email",
                    example: "exec@company.com",
                  },
                },
              },
            },
          },
        },
        responses: {
          200: {
            description: "Summary generated and email sent",
            content: {
              "application/json": {
                example: {
                  message: "Summary generated and sent successfully.",
                  recipient: "exec@company.com",
                  preview: "AI-generated executive brief...",
                  meta: {
                    filename: "sales_q1_2026.csv",
                    rows: 6,
                    columns: ["Date", "Product_Category", "Region", "Units_Sold", "Unit_Price", "Revenue", "Status"],
                  },
                },
              },
            },
          },
          400: {
            description: "Bad request",
            content: {
              "application/json": {
                example: { error: "Only .csv and .xlsx files are accepted." },
              },
            },
          },
          429: {
            description: "Rate limit exceeded",
            content: {
              "application/json": {
                example: { error: "Too many requests. Please wait a minute and try again." },
              },
            },
          },
          502: {
            description: "Upstream service error (AI or email)",
            content: {
              "application/json": {
                example: { error: "AI generation failed: ..." },
              },
            },
          },
        },
      },
    },
  },
};