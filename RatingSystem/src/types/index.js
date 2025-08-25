/**
 * @typedef {Object} User
 * @property {string} id
 * @property {string} name
 * @property {string} email
 * @property {string} address
 * @property {"admin" | "user" | "store_owner"} role
 * @property {string=} storeId
 * @property {string} createdAt
 */

/**
 * @typedef {Object} Rating
 * @property {string} id
 * @property {string} userId
 * @property {string} storeId
 * @property {number} rating
 * @property {string} userName
 * @property {string} userEmail
 * @property {string} comment
 * @property {string} createdAt
 * @property {string} updatedAt
 */

/**
 * @typedef {Object} Store
 * @property {string} id
 * @property {string} name
 * @property {string} email
 * @property {string} address
 * @property {string} ownerId
 * @property {Rating[]} ratings
 * @property {number} averageRating
 * @property {string} createdAt
 */

/**
 * @typedef {Object} AuthState
 * @property {User|null} user
 * @property {boolean} isAuthenticated
 * @property {boolean} loading
 */

/**
 * @typedef {Object} DashboardStats
 * @property {number} totalUsers
 * @property {number} totalStores
 * @property {number} totalRatings
 */
