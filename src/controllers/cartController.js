const cartService = require('../services/cartService');

//view cart

exports.getCart = async (req, res, next) => 
    {
        try {
           const customerId = req.user.id; 
           const cart = await cartService.getCart(customerId);
           res.json(cart);
        } catch (error) {
            next(error);
        }
    
    };

    //add product

    exports.addToCart = async (req, res, next) => {
        try {
            const customerId = req.user.id;
            const {productId, quantity } = req.body;
            const updatedCart = await cartService.addToCart(customerId, productId, quantity);
            res.status(201).send({status: "ok", msg: "successful added a product"})
        } catch (error) {
            next(error);
        }
    };

    
// Update product quantity in cart
exports.updateCartItem = async (req, res, next) => {
  try {
    const customerId = req.user.id;
    const { productId } = req.params;
    const { quantity } = req.body;
    const updatedCart = await cartService.updateCartItem(customerId, productId, quantity);
    res.json(updatedCart);
  } catch (error) {
    next(error);
  }
};

// Remove a product from cart
exports.removeCartItem = async (req, res, next) => {
  try {
    const customerId = req.user.id;
    const { productId } = req.params;
    const updatedCart = await cartService.removeCartItem(customerId, productId);
    res.json(updatedCart);
  } catch (error) {
    next(error);
  }
};

// Clear cart
exports.clearCart = async (req, res, next) => {
  try {
    const customerId = req.user.id;
    await cartService.clearCart(customerId);
    res.status(204).send();
  } catch (error) {
    next(error);
  }
};