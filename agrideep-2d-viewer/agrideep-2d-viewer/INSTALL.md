# 2D layer viewer - install

1. Copy the src/ folders from here into frontend/src/ (7 new files, nothing is overwritten).
2. In frontend/src/App.jsx add:
   import ParcelMapPage from "./pages/ParcelMapPage"
   <Route path="/map/:parcelId" element={<ParcelMapPage />} />
3. Add an entry point, e.g. in the parcel list of SpatialReportPage.jsx:
   <Link className={styles.primaryButton} to={`/map/${parcel.id}`}>Open map</Link>
4. npm run lint && npm run dev, then open /map/<parcel-id>.

If the map shows "No image for this date and layer", edit only src/api/observations.js
so its field names match the real response of GET /parcels/{id}/observations.
