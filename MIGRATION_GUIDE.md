# Database Migration Guide: MariaDB to PostgreSQL Integration
# This guide helps migrate data from the existing MariaDB schema to the enhanced Prisma schema

## Overview
This migration integrates the comprehensive church management features from the MariaDB schema
into the existing Next.js application with Prisma ORM.

## Migration Steps

### 1. Geographic Hierarchy Migration
```sql
-- Migrate countries
INSERT INTO "Country" (name, code)
SELECT Country_Name, Country_Code FROM tbl_country;

-- Migrate regions
INSERT INTO "Region" (name, code, "countryId")
SELECT r.Region_Name, r.Region_Code, c.id
FROM tbl_region r
JOIN "Country" c ON c.code = r.Country_ID;

-- Migrate districts
INSERT INTO "District" (name, code, "regionId")
SELECT d.District_Name, d.District_Code, r.id
FROM tbl_district d
JOIN "Region" r ON r.code = d.Region_ID;
```

### 2. Church Organizational Hierarchy Migration
```sql
-- Migrate service regions
INSERT INTO "ServiceRegion" (name, code, "countryId", "regionId", "districtId")
SELECT sr.Service_Region_Name, sr.Service_Region_Code, c.id, r.id, d.id
FROM tbl_service_region sr
JOIN "Country" c ON c.code = sr.Country_ID
JOIN "Region" r ON r.code = sr.Region_ID
JOIN "District" d ON d.code = sr.District_ID;

-- Continue with centres, areas, zones, cells...
```

### 3. User/Member Data Migration
```sql
-- Migrate believers to users (enhanced User model)
INSERT INTO "User" (
  "firstName", "middleName", "sirName", gender, "birthDate",
  "birthPlace", residence, street, "houseNumber", "houseDescription",
  "houseStatus", "postalAddress", phone, email, "marriageStatus",
  "educationLevel", "jobStatus", "churchPosition", "registrationNumber",
  "registrationDate", "believerId", "countryId", "regionId", "districtId",
  "serviceRegionId", "centreId", "areaId", "zoneId", "cellId"
)
SELECT
  b.First_Name, b.Middle_Name, b.Last_Name,
  CASE WHEN b.Gender = 'Male' THEN 'MALE' WHEN b.Gender = 'Female' THEN 'FEMALE' ELSE 'OTHER' END,
  b.Birth_Date, b.Birth_Place, b.Residence, b.Street, b.House_Number,
  b.House_Description, b.House_Status, b.Postal_Address, b.Phone, b.Email,
  CASE WHEN b.Marriage_Status = 'Single' THEN 'SINGLE' WHEN b.Marriage_Status = 'Married' THEN 'MARRIED' ELSE 'OTHER' END,
  CASE WHEN b.Education_Level = 'Primary' THEN 'PRIMARY' WHEN b.Education_Level = 'Secondary' THEN 'SECONDARY' ELSE 'OTHER' END,
  CASE WHEN b.Job_Status = 'Employed' THEN 'EMPLOYED' ELSE 'OTHER' END,
  CASE WHEN b.Church_Position = 'Member' THEN 'MEMBER' ELSE 'OTHER' END,
  b.Registration_Number, b.Registration_Date, b.Believer_ID,
  c.id, r.id, d.id, sr.id, sc.id, sa.id, sz.id, scl.id
FROM tbl_believers b
LEFT JOIN "Country" c ON c.code = b.Country_ID
LEFT JOIN "Region" r ON r.code = b.Region_ID
LEFT JOIN "District" d ON d.code = b.District_ID
LEFT JOIN "ServiceRegion" sr ON sr.code = b.Service_Region_ID
LEFT JOIN "ServiceCentre" sc ON sc.code = b.Centre_ID
LEFT JOIN "ServiceArea" sa ON sa.code = b.Area_ID
LEFT JOIN "Zone" sz ON sz.name = b.Zone_ID  -- Adjust based on actual mapping
LEFT JOIN "ServiceCell" scl ON scl.name = b.Cell_ID;
```

### 4. Financial Data Migration
```sql
-- Migrate Sunday offerings
INSERT INTO "SundayOffering" (
  "userId", "registrationNumber", "serviceRegionId", "centreId", "areaId",
  "zoneId", "cellId", "sundayDate", tithe, charity, gratitude, gospel,
  firstfruits, construction, others, total, "recordedById"
)
SELECT
  u.id, o.Registration_Number, sr.id, sc.id, sa.id, sz.id, scl.id,
  o.Sunday_Date, o.Offer_Tithe, o.Offer_Charity, o.Offer_Gratitude,
  o.Offer_Gospel, o.Offer_Firstfruits, o.Offer_Construction, o.Offer_Others,
  (o.Offer_Tithe + o.Offer_Charity + o.Offer_Gratitude + o.Offer_Gospel +
   o.Offer_Firstfruits + o.Offer_Construction + o.Offer_Others),
  ru.id  -- User who recorded this
FROM tbl_sunday_offerings o
JOIN "User" u ON u."registrationNumber" = o.Registration_Number
LEFT JOIN "ServiceRegion" sr ON sr.code = o.Service_Region_ID
LEFT JOIN "ServiceCentre" sc ON sc.code = o.Centre_ID
LEFT JOIN "ServiceArea" sa ON sa.code = o.Area_ID
LEFT JOIN "Zone" sz ON sz.id = o.Zone_ID
LEFT JOIN "ServiceCell" scl ON scl.id = o.Cell_ID
JOIN "User" ru ON ru.id = o.User_ID;  -- Assuming User_ID links to recording user
```

### 5. Event Data Migration
```sql
-- Migrate events
INSERT INTO "Event" (
  name, description, purpose, "targetedAudience", "eventDate", "endDate",
  location, type, "isGuestEvent", "registrationEndDate", "createdById"
)
SELECT
  Event_Name, Event_Purpose, Event_Purpose, Targeted_Audience,
  Event_Start_Date, Event_End_Date, Event_Place,
  CASE WHEN Targeted_Audience = 'Youth' THEN 'YOUTH' ELSE 'OTHER' END,
  0, Registration_End_Date, u.id
FROM tbl_events e
LEFT JOIN "User" u ON u.id = e.User_ID;

-- Migrate guest events
INSERT INTO "Event" (
  name, description, purpose, "targetedAudience", "eventDate", "endDate",
  location, type, "isGuestEvent", "registrationEndDate", "createdById"
)
SELECT
  Event_Name, Event_Purpose, Event_Purpose, Targeted_Audience,
  Event_Start_Date, Event_End_Date, Event_Place,
  CASE WHEN Targeted_Audience = 'Youth' THEN 'YOUTH' ELSE 'OTHER' END,
  1, Registration_End_Date, u.id
FROM tbl_guest_events ge
LEFT JOIN "User" u ON u.id = ge.User_ID;
```

## Post-Migration Tasks

1. **Update Application Code**
   - Modify forms to use new geographic fields
   - Update member registration to include comprehensive data
   - Add offerings management interface
   - Enhance event management for guest events

2. **Data Validation**
   - Verify all foreign key relationships
   - Check data integrity across hierarchies
   - Validate financial calculations

3. **Testing**
   - Test user registration with new fields
   - Verify reporting with enhanced hierarchies
   - Test offerings recording and reporting

## Benefits of Integration

- **Comprehensive Member Data**: Full profile information including personal, contact, and church details
- **Rich Geographic Hierarchy**: Country → Region → District for location management
- **Detailed Church Structure**: Service Region → Centre → Area → Zone → Cell
- **Financial Tracking**: Multi-category offerings with detailed reporting
- **Enhanced Events**: Support for both member and guest events with comprehensive registration
- **Better Reporting**: Hierarchical reporting capabilities across all organizational levels

## Migration Script
Run the Prisma migration after updating the schema:
```bash
npx prisma migrate dev --name enhance-schema-with-mariadb-integration
npx prisma generate
```</content>
<parameter name="filePath">c:\Users\MAXFYNN\Desktop\amaninext\MIGRATION_GUIDE.md
