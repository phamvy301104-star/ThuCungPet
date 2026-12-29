import { Router } from 'express';
import { authenticate, authorize, optionalAuth } from '../middlewares/auth.js';
import { validate } from '../middlewares/validate.js';
import * as v from '../validators/schemas.js';
import * as auth from '../controllers/authController.js';
import * as svc from '../controllers/serviceController.js';
import * as pets from '../controllers/petController.js';
import * as shop from '../controllers/shopController.js';
import * as community from '../controllers/communityController.js';
import * as dashboard from '../controllers/dashboardController.js';
import * as settings from '../controllers/settingsController.js';
import * as payments from '../controllers/paymentController.js';

const router = Router();
const admin = [authenticate, authorize('admin')];
// Staff can manage day-to-day operations (orders, bookings, services availability, customer contact)
// but cannot touch role assignments, the product catalogue, or pet-listing moderation.
const staffOrAdmin = [authenticate, authorize('admin', 'staff')];

router.get('/health', (_req, res) => res.json({ status: 'ok', service: 'DichVuPet API' }));

// auth
router.post('/auth/register', validate(v.registerSchema), auth.register);
router.post('/auth/login', validate(v.loginSchema), auth.login);
router.post('/auth/google', validate(v.googleLoginSchema), auth.googleLogin);
router.get('/auth/me', authenticate, auth.me);
router.patch('/auth/me', authenticate, validate(v.updateProfileSchema), auth.updateMe);

// services & bookings
router.get('/services', optionalAuth, svc.listServices);
router.get('/services/:id', svc.getService);
router.post('/services', ...admin, validate(v.serviceSchema), svc.createService);
router.put('/services/:id', ...staffOrAdmin, validate(v.serviceSchema.partial()), svc.updateService);
router.delete('/services/:id', ...admin, svc.deleteService);

router.post('/bookings', authenticate, validate(v.bookingSchema), svc.createBooking);
router.get('/bookings/mine', authenticate, svc.myBookings);
router.get('/bookings', ...staffOrAdmin, svc.allBookings);
router.patch('/bookings/:id/cancel', authenticate, svc.cancelBooking);
router.patch('/bookings/:id/status', ...staffOrAdmin, validate(v.bookingStatusSchema), svc.setBookingStatus);

// pet marketplace
router.get('/pets', pets.list);
router.get('/pets/favorites', authenticate, pets.favorites);
router.get('/pets/mine', authenticate, pets.mine);
router.get('/pets/moderation', ...admin, pets.moderationList);
router.get('/pets/:id', optionalAuth, pets.get);
router.post('/pets', authenticate, validate(v.petListingSchema), pets.create);
router.put('/pets/:id', ...admin, validate(v.petListingSchema.partial()), pets.update);
router.patch('/pets/:id/approval', ...admin, validate(v.approvalSchema), pets.setApproval);
router.post('/pets/:id/favorite', authenticate, pets.favorite);
router.delete('/pets/:id', authenticate, pets.remove);

// shop & orders
router.get('/products', shop.listProducts);
router.get('/products/facets', shop.facets);
router.get('/products/:id', shop.getProduct);
router.post('/products', ...admin, validate(v.productSchema), shop.createProduct);
router.put('/products/:id', ...admin, validate(v.productSchema.partial()), shop.updateProduct);
router.delete('/products/:id', ...admin, shop.deleteProduct);

router.post('/orders', authenticate, validate(v.orderSchema), shop.createOrder);
router.get('/orders/mine', authenticate, shop.myOrders);
router.get('/orders', ...staffOrAdmin, shop.allOrders);
router.get('/orders/:id', authenticate, shop.getOrder);
router.patch('/orders/:id/paid', ...staffOrAdmin, shop.markOrderPaid);
router.post('/payments/sepay-webhook', payments.sepayWebhook);
router.patch('/orders/:id/status', ...staffOrAdmin, validate(v.orderStatusSchema), shop.setOrderStatus);

// community
router.get('/posts', community.listPosts);
router.get('/posts/moderation', ...admin, community.listForModeration);
router.post('/posts', authenticate, validate(v.postSchema), community.createPost);
router.post('/posts/:id/like', authenticate, community.likePost);
router.post('/posts/:id/vote', authenticate, validate(v.voteSchema), community.votePoll);
router.post('/posts/:id/comments', authenticate, validate(v.commentSchema), community.commentPost);
router.post('/posts/:id/share', community.sharePost);
router.patch('/posts/:id/status', ...admin, validate(v.postStatusSchema), community.setPostStatus);
router.delete('/posts/:id', authenticate, community.deletePost);

// site settings (public read, admin write)
router.get('/settings', settings.get);
router.put('/settings/social', ...admin, validate(v.socialSettingsSchema), settings.updateSocial);
router.put('/settings/bank', ...admin, validate(v.bankSettingsSchema), settings.updateBank);

// contact
router.post('/contact', validate(v.contactSchema), community.createContact);
router.get('/contact', ...staffOrAdmin, community.listContacts);
router.patch('/contact/:id/handled', ...staffOrAdmin, community.handleContact);

// AI
router.post('/ai/chat', validate(v.aiChatSchema), community.chat);
router.post('/ai/recognize', validate(v.recognizeSchema), community.recognize);

// admin
router.get('/admin/stats', ...staffOrAdmin, community.stats);
router.get('/admin/users', ...staffOrAdmin, community.listUsers);
router.patch('/admin/users/:id/role', ...admin, validate(v.userRoleSchema), community.setUserRole);

// dashboard (role-aware: admin/staff see system-wide data, customers see their own)
router.get('/dashboard/overview', authenticate, dashboard.overview);
router.get('/dashboard/today-schedule', authenticate, dashboard.todaySchedule);
router.get('/dashboard/recent-orders', authenticate, dashboard.recentOrders);
router.get('/dashboard/revenue-chart', ...staffOrAdmin, dashboard.revenueChart);
router.get('/dashboard/service-distribution', ...staffOrAdmin, dashboard.serviceDistribution);
router.get('/dashboard/product-stats', ...staffOrAdmin, dashboard.productStats);
router.get('/dashboard/pets-summary', authenticate, dashboard.petsSummary);
router.get('/dashboard/reports', ...staffOrAdmin, dashboard.reports);
router.get('/dashboard/activity', ...staffOrAdmin, dashboard.activity);
router.get('/dashboard/notifications', authenticate, dashboard.notifications);

export default router;
