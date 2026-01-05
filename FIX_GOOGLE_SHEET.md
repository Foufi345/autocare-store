# Fixed Google Apps Script for Booking System

The issue you are seeing in your Google Sheet (empty Phone column, Phone Number appearing in Date column) is because the backend script still expects an **Email** field, which we removed from the form.

This causes a column mismatch:
*   **Script Logic:** `[... Name, Email (Empty), Phone, Date ...]`
*   **Sheet Columns:** `[... Name, Phone, Date ...]`

## How to Fix

1.  Open your **Google Sheet**.
2.  Go to **Extensions > Apps Script**.
3.  Replace the entire code with the version below (which removes the email field).
4.  **Important:** Click **Deploy > Manage deployments > Edit (pencil icon) > New version**, then click **Deploy**. (You must deploy a new version for changes to take effect).

```javascript
function doPost(e) {
  var sheet = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  var data = JSON.parse(e.postData.contents);
  
  sheet.appendRow([
    data.booking_id,
    data.submission_date,
    data.service,
    data.name,
    // data.email,  <-- REMOVED
    data.phone,
    data.preferred_date,
    data.preferred_time,
    data.car_make,
    data.car_model,
    data.car_year,
    data.license_plate,
    data.notes
  ]);
  
  return ContentService.createTextOutput("Success").setMimeType(ContentService.MimeType.TEXT);
}
```
