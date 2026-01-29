
const functions = require("firebase-functions");
const admin = require("firebase-admin");

admin.initializeApp();

exports.setUserRoleAndProfile = functions.https.onCall(async (data, context) => {
  // 1. Function must only execute if the caller is authenticated
  if (!context.auth) {
    throw new functions.https.HttpsError(
      "unauthenticated",
      "The function must be called while authenticated."
    );
  }
  const uid = context.auth.uid;
  const { role } = data;

  // 2. Accept input and 3. Validate the role strictly
  if (role !== "farmer" && role !== "consumer") {
    throw new functions.https.HttpsError(
      "invalid-argument",
      'The "role" parameter must be either "farmer" or "consumer".'
    );
  }

  const db = admin.firestore();
  const userRoleRef = db.collection("users").doc(uid);

  try {
    // 7. Operation must be atomic using Firestore transactions
    await db.runTransaction(async (transaction) => {
      // 4. Check Firestore /users/{uid}
      const userRoleDoc = await transaction.get(userRoleRef);

      // If document exists -> block execution permanently
      if (userRoleDoc.exists) {
        // 9. Handle errors safely (do NOT throw HttpsError inside transactions)
        throw new Error("ALREADY_EXISTS");
      }

      // 6. Profile creation must include...
      const userRecord = await admin.auth().getUser(uid);
      const { displayName, email, photoURL } = userRecord;

      const baseProfileData = {
        uid,
        name: displayName || "New User",
        email: email || "",
        photoURL: photoURL || "",
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        profileComplete: false,
      };

      // 5. If document does NOT exist:
      // Create /users/{uid}
      transaction.set(userRoleRef, {
        role,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
      });

      // Create exactly ONE profile document
      if (role === "farmer") {
        const farmerProfileRef = db.collection("farmers").doc(uid);
        transaction.set(farmerProfileRef, baseProfileData);
      } else { // role === "consumer"
        const consumerProfileRef = db.collection("consumers").doc(uid);
        transaction.set(consumerProfileRef, baseProfileData);
      }
    });

    console.log(`Successfully assigned role '${role}' to user ${uid}.`);
    return { success: true, role };

  } catch (error) {
    console.error("Role assignment transaction failed for UID:", uid, "Error:", error);

    // Re-throw specific errors from the transaction as HttpsError
    if (error.message === "ALREADY_EXISTS") {
      throw new functions.https.HttpsError(
        "already-exists",
        "A role has already been assigned to this user and cannot be changed."
      );
    }
    
    // Re-throw any HttpsErrors that might have occurred before the transaction
    if (error instanceof functions.https.HttpsError) {
        throw error;
    }

    // For any other unexpected errors, throw a generic internal error
    throw new functions.https.HttpsError(
      "internal",
      "An unexpected error occurred while setting the user role."
    );
  }
});

exports.createCrop = functions.https.onCall(async (data, context) => {
  if (!context.auth) {
    throw new functions.https.HttpsError(
      "unauthenticated",
      "You must be logged in to create a crop."
    );
  }

  const uid = context.auth.uid;
  const db = admin.firestore();

  const {
    cropName,
    category,
    quantityKg,
    freshnessWindow,
    certifications
  } = data;

  // Basic validation
  if (typeof cropName !== "string" || cropName.trim() === "") {
    throw new functions.https.HttpsError("invalid-argument", "Invalid cropName.");
  }
  if (typeof category !== "string" || category.trim() === "") {
    throw new functions.https.HttpsError("invalid-argument", "Invalid category.");
  }
  if (typeof quantityKg !== "number" || quantityKg <= 0) {
    throw new functions.https.HttpsError("invalid-argument", "Invalid quantityKg.");
  }
  if (
    !freshnessWindow ||
    typeof freshnessWindow.start !== "string" ||
    typeof freshnessWindow.end !== "string"
  ) {
    throw new functions.https.HttpsError("invalid-argument", "Invalid freshnessWindow.");
  }

  const startDate = new Date(freshnessWindow.start);
  const endDate = new Date(freshnessWindow.end);

  if (isNaN(startDate.getTime()) || isNaN(endDate.getTime()) || endDate <= startDate) {
    throw new functions.https.HttpsError("invalid-argument", "Invalid freshnessWindow dates.");
  }

  if (
    !Array.isArray(certifications) ||
    certifications.some(c => typeof c !== "string" || c.trim() === "")
  ) {
    throw new functions.https.HttpsError(
      "invalid-argument",
      "Certifications must be an array of non-empty strings."
    );
  }

  try {
    const cropId = await db.runTransaction(async (tx) => {
      const userRef = db.collection("users").doc(uid);
      const userSnap = await tx.get(userRef);

      if (!userSnap.exists || userSnap.data().role !== "farmer") {
        throw new Error("NOT_FARMER");
      }

      const cropRef = db.collection("crops").doc();

      tx.set(cropRef, {
        cropName: cropName.trim(),
        category: category.trim(),
        quantityKg,
        freshnessWindow: {
          start: admin.firestore.Timestamp.fromDate(startDate),
          end: admin.firestore.Timestamp.fromDate(endDate),
        },
        certifications: certifications.map(c => c.trim()),
        farmerId: uid,
        status: "active",
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      });

      return cropRef.id;
    });

    return { success: true, cropId };

  } catch (err) {
    if (err.message === "NOT_FARMER") {
      throw new functions.https.HttpsError(
        "permission-denied",
        "Only farmers can create crops."
      );
    }

    console.error("Crop creation failed:", err);
    throw new functions.https.HttpsError(
      "internal",
      "An unexpected error occurred while creating the crop."
    );
  }
});
