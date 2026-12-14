// ========================================
// REUSABLE SORTING FUNCTION
// ========================================

function sortRecords(records, sortBy, nameKey = "name") {

    // Create a copy of original data

    const sortedRecords = [...records];


    switch (sortBy) {

        // Name A-Z

        case "name-asc":

            return sortedRecords.sort((a, b) =>

                String(a[nameKey] || "").localeCompare(
                    String(b[nameKey] || ""),
                    undefined,
                    { sensitivity: "base" }
                )

            );


        // Name Z-A

        case "name-desc":

            return sortedRecords.sort((a, b) =>

                String(b[nameKey] || "").localeCompare(
                    String(a[nameKey] || ""),
                    undefined,
                    { sensitivity: "base" }
                )

            );


        // Newest First

        case "newest":

            return sortedRecords.sort((a, b) =>

                (Date.parse(b.createdAt) || 0) -
                (Date.parse(a.createdAt) || 0)

            );


        // Oldest First

        case "oldest":

            return sortedRecords.sort((a, b) =>

                (Date.parse(a.createdAt) || 0) -
                (Date.parse(b.createdAt) || 0)

            );


        // Original order

        default:

            return sortedRecords;

    }

}