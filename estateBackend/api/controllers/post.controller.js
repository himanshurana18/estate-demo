import prisma from "../lib/prisma.js";
import jwt from "jsonwebtoken";

export const getPosts = async (req, res) => {
  const query = req.query;

  // Build filters
  const filters = {};

  // Case-insensitive city match
  if (query.city) {
    filters.city = {
      equals: query.city,
      mode: "insensitive", // 👈 this makes it case-insensitive
    };
  }

  if (query.type) filters.type = query.type;
  if (query.property) filters.property = query.property;

  if (query.bedroom && !isNaN(parseInt(query.bedroom))) {
    filters.bedroom = parseInt(query.bedroom);
  }

  if (
    query.minPrice &&
    query.maxPrice &&
    !isNaN(parseInt(query.minPrice)) &&
    !isNaN(parseInt(query.maxPrice))
  ) {
    filters.price = {
      gte: parseInt(query.minPrice),
      lte: parseInt(query.maxPrice),
    };
  }

  try {
    const posts = await prisma.post.findMany({
      where: filters,
    });

    setTimeout(() => {
      res.status(200).json(posts);
    }, 5000);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Failed to get posts" });
  }
};

// export const getPost = async (req, res) => {
//   const id = req.params.id;
//   try {
//     const post = await prisma.post.findUnique({
//       where: { id },
//       include: {
//         postDetail: true,
//         user: {
//           select: {
//             username: true,
//             avatar: true,
//           },
//         },
//       },
//     });
//     post.postDetail = post.postDetail[0];

//     const token = req.cookies?.token;

//     if (token) {
//       jwt.verify(token, process.env.JWT_SECRET_KEY, async (err, payload) => {
//         if (!err) {
//           const saved = await prisma.savedPost.findUnique({
//             where: {
//               userId_postId: {
//                 postId: id,
//                 userId: payload.id,
//               },
//             },
//           });
//           res.status(200).json({ ...post, isSaved: saved ? true : false });
//         }
//       });
//     }
//     res.status(200).json({ ...post, isSaved: false });
//   } catch (err) {
//     console.log(err);
//     res.status(500).json({ message: "Failed to get post" });
//   }
// };
export const getPost = async (req, res) => {
  const id = req.params.id;
  const token = req.cookies?.token;

  try {
    const post = await prisma.post.findUnique({
      where: { id },
      include: {
        postDetail: true,
        user: {
          select: {
            username: true,
            avatar: true,
          },
        },
      },
    });

    post.postDetail = post.postDetail[0];

    let isSaved = false;

    if (token) {
      try {
        const payload = jwt.verify(token, process.env.JWT_SECRET_KEY);
        const saved = await prisma.savedPost.findUnique({
          where: {
            userId_postId: {
              postId: id,
              userId: payload.id,
            },
          },
        });
        isSaved = !!saved;
      } catch (err) {
        // Token invalid — fallback to isSaved = false
      }
    }

    return res.status(200).json({ ...post, isSaved });
  } catch (err) {
    console.log(err);
    return res.status(500).json({ message: "Failed to get post" });
  }
};

export const addPost = async (req, res) => {
  const body = req.body;
  const tokenUserId = req.userId;

  try {
    const newPost = await prisma.post.create({
      data: {
        ...body.postData,
        userId: tokenUserId,
        postDetail: {
          create: body.postDetail,
        },
      },
    });

    res.status(200).json(newPost);
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Failed to create post" });
  }
};
// export const addPost = async (req, res) => {
//   const body = req.body;
//   const tokenUserId = req.userId;

//   const requiredFields = [
//     "title",
//     "price",
//     "imges",
//     "address",
//     "city",
//     "bedroom",
//     "bathroom",
//     "latitude",
//     "longitude",
//     "type",
//     "property",
//   ];

//   const missingFields = requiredFields.filter(
//     (field) => !body.postData?.[field]
//   );

//   if (missingFields.length > 0) {
//     return res.status(400).json({
//       message: `Missing required fields: ${missingFields.join(", ")}`,
//     });
//   }

//   try {
//     const newPost = await prisma.post.create({
//       data: {
//         ...body.postData,
//         userId: tokenUserId,
//       },
//     });
//     res.status(200).json(newPost);
//   } catch (err) {
//     console.log(err);
//     res.status(500).json({ message: "Failed to create post" });
//   }
// };

export const updatePost = async (req, res) => {
  try {
    res.status(200).json();
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Failed to update posts" });
  }
};

export const deletePost = async (req, res) => {
  const id = req.params.id;
  const tokenUserId = req.userId;

  try {
    const post = await prisma.post.findUnique({
      where: { id },
    });

    if (post.userId !== tokenUserId) {
      return res.status(403).json({ message: "Not Authorized!" });
    }

    await prisma.post.delete({
      where: { id },
    });

    res.status(200).json({ message: "Post deleted" });
  } catch (err) {
    console.log(err);
    res.status(500).json({ message: "Failed to delete post" });
  }
};
