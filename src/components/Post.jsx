import React, { useEffect, useState } from "react";
import styled, { keyframes } from "styled-components";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faHeart as faHeartRegular,
  faComment,
} from "@fortawesome/free-regular-svg-icons";
import { faHeart as faHeartSolid } from "@fortawesome/free-solid-svg-icons";
import { useStateValue } from "../StateProvider";
import {
  addDoc,
  collection,
  doc,
  getDoc,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
} from "firebase/firestore";
import db from "../firebase";
import Dialog from "@mui/material/Dialog";
import DialogTitle from "@mui/material/DialogTitle";
import DialogContent from "@mui/material/DialogContent";

function Post({ userName, photoURL, imageURL, caption, postID }) {
  const [moreButton, setMoreButton] = useState(false);
  const [{ user }] = useStateValue();

  const [likesOnPost, setLikesOnPost] = useState({ likes: [] });
  const [likeState, setLikeState] = useState({ like: 0, likeActive: false });
  const [showBigHeart, setShowBigHeart] = useState(false);

  const [commentInput, setCommentInput] = useState("");

  const [commentOnPost, setCommentOnPost] = useState([]);
  const [commentState, setCommentState] = useState({
    comments: commentOnPost?.length > 0 ? commentOnPost.length : 0,
  });

  const handleComment = (e) => {
    e.preventDefault();

    if (commentInput.length > 0) {
      let payLoad = {
        commentInput,
        userName: user?.userName,
        photoURL: user?.photoURL,
        timeStamp: serverTimestamp(),
      };

      const docRef = doc(db, "comments", postID);

      addDoc(collection(docRef, "list"), payLoad);

      setCommentInput("");
    } else {
      alert("No comment entered");
    }
  };

  const getComments = async () => {
    const q = query(
      collection(db, "comments", postID, "list"),
      orderBy("timeStamp", "desc")
    );

    onSnapshot(q, (snapshot) => {
      setCommentOnPost(snapshot.docs);
      setCommentState({
        comments: snapshot.docs.length,
      });
    });
  };

  useEffect(() => {
    getComments();
  }, [commentState]);

  const [openDialog, setOpenDialog] = useState(false);

  const handleLike = async () => {
    if (!user?.userName) return;

    if (likesOnPost.likes.includes(user.userName)) {
      // dislike functionality
      const updatedLikes = likesOnPost.likes.filter(
        (likedUser) => likedUser !== user.userName
      );
      setLikesOnPost({ likes: updatedLikes });
      await setDoc(doc(db, "likes", postID), { likes: updatedLikes });
      setLikeState({
        like: updatedLikes.length,
        likeActive: false,
      });
    } else {
      // like functionality
      const updatedLikes = [...likesOnPost.likes, user.userName];
      setLikesOnPost({ likes: updatedLikes });
      await setDoc(doc(db, "likes", postID), { likes: updatedLikes });
      setLikeState({
        like: updatedLikes.length,
        likeActive: true,
      });
    }
  };

  const handleDoubleTap = () => {
    if (!likeState.likeActive) {
      handleLike(); // only like on double-tap if not already liked
    }

    // show big heart animation
    setShowBigHeart(true);
    setTimeout(() => setShowBigHeart(false), 800);
  };

  const getLikes = async () => {
    const docRef = doc(db, "likes", postID);
    const docSnap = await getDoc(docRef);

    if (docSnap.exists()) {
      const data = docSnap.data();
      setLikesOnPost(data);
      setLikeState({
        like: data?.likes?.length || 0,
        likeActive: data?.likes?.includes(user?.userName) || false,
      });
    } else {
      setLikesOnPost({ likes: [] });
      setLikeState({ like: 0, likeActive: false });
    }
  };

  useEffect(() => {
    getLikes();
  }, [postID, user]);

  return (
    <Container>
      <Dialog
        open={openDialog}
        onClose={() => setOpenDialog(false)}
        maxWidth="md"
        fullWidth
      >
        <DialogTitle>Comments</DialogTitle>
        <DialogContent>
          <AllCommentsContainer>
            {commentOnPost.map((comment) => (
              <div key={comment.id} className="post__comment">
                <div className="user__img">
                  <img src={comment?.data().photoURL} alt="" />
                </div>
                <div className="user__comment">
                  <strong>{comment.data().userName}</strong>
                  <p>{comment.data().commentInput}</p>
                </div>
              </div>
            ))}
          </AllCommentsContainer>
        </DialogContent>
      </Dialog>
      <UserInfo>
        <img src={photoURL} alt="" />
        <p>{userName}</p>
      </UserInfo>

      <Content onDoubleClick={handleDoubleTap}>
        <img src={imageURL} alt="" />
        {showBigHeart && (
          <BigHeart>
            <FontAwesomeIcon icon={faHeartSolid} />
          </BigHeart>
        )}
      </Content>

      <PostCTA>
        <CTAButtons>
          <FontAwesomeIcon
            className="img__reaction"
            icon={likeState.likeActive ? faHeartSolid : faHeartRegular}
            onClick={handleLike}
            style={{
              color: likeState.likeActive ? "red" : "black",
            }}
          />
          <FontAwesomeIcon
            className="img__reaction"
            icon={faComment}
            onClick={() => setOpenDialog(true)}
          />
        </CTAButtons>

        <LikeCount>
          <p>{likeState.like} Likes</p>
        </LikeCount>

        <PostDescription moreButton={moreButton}>
          <h4>{caption}</h4>

          <div className="recent__comment">
            <strong>{commentOnPost[0]?.data().userName}</strong>
            <p>{commentOnPost[0]?.data().commentInput}</p>
          </div>

          <div className="btn__descriptions">
            <p onClick={() => setOpenDialog(true)}>view all comments</p>
            <p onClick={() => setMoreButton(!moreButton)}>
              {!moreButton ? "more" : "less"}
            </p>
          </div>
        </PostDescription>

        <CommentInput>
          <input
            type="text"
            placeholder="Add your comment..."
            onChange={(e) => setCommentInput(e.target.value)}
            value={commentInput}
          />
          <button onClick={handleComment}>Post</button>
        </CommentInput>
      </PostCTA>
    </Container>
  );
}

/* ---------------- STYLES ---------------- */

const Container = styled.div`
  height: fit-content;
  width: 100%;
  border: 1px solid lightgray;
  background-color: #fff;
  margin-top: 20px;
`;

const UserInfo = styled.div`
  height: 60px;
  padding: 5px 10px;
  display: flex;
  align-items: center;
  border-bottom: 1px solid lightgray;

  p {
    font-size: 14px;
    line-height: 18px;
    font-weight: 600;
    margin-left: 10px;
  }

  img {
    width: 38px;
    height: 38px;
    border-radius: 100%;
    margin-left: 10px;
    border: 1px solid lightgray;
  }
`;

const Content = styled.div`
  width: 100%;
  display: flex;
  border-bottom: 1px solid lightgray;
  position: relative;

  img {
    width: 100%;
  }
`;

/* Heart animation */
const pop = keyframes`
  0% { transform: scale(0.3); opacity: 0; }
  50% { transform: scale(1.2); opacity: 1; }
  100% { transform: scale(1); opacity: 0; }
`;

const BigHeart = styled.div`
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  color: red;
  font-size: 100px;
  animation: ${pop} 0.8s ease-out forwards;
`;

const PostCTA = styled.div`
  width: 90%;
  margin: auto;
`;

const CTAButtons = styled.div`
  height: 54px;
  display: flex;
  align-items: center;

  .img__reaction {
    width: 22px;
    height: 22px;
    margin: 10px;
    cursor: pointer;
  }
`;

const LikeCount = styled.div`
  p {
    font-size: 15px;
    font-weight: 600;
    margin-bottom: 10px;
  }
`;

const PostDescription = styled.div`
  display: flex;
  flex-direction: column;
  width: 100%;

  h4 {
    font-size: 14px;
    line-height: 20px;
    border: none;
    width: 100%;
    height: ${(props) => (props.moreButton ? "fit-content" : "40px")};
    overflow-y: hidden;
    min-height: 40px;
    font-weight: 500;
    word-break: break-word;
  }

  .btn__descriptions {
    font-size: 14px;
    display: flex;
    justify-content: space-between;
    margin-top: 10px;
    margin-bottom: 10px;
    color: gray;

    p {
      cursor: pointer;
    }
  }

  .recent__comment {
    font-size: 14px;
    display: flex;
    align-items: center;
    margin: 10px;
    strong {
      margin-right: 10px;
    }
  }
`;

const CommentInput = styled.div`
  padding: 10px 0;
  width: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  border-top: 1px solid lightgray;

  input {
    flex: 0.9;
    height: 30px;
    border: none;
    margin-right: 10px;
    outline: none;
  }

  button {
    background: transparent;
    border: none;
    outline: none;
    font-size: 16px;
    color: #18a4f8;
    cursor: pointer;
  }
`;

const AllCommentsContainer = styled.div`
  padding: 16px;

  .post__comment {
    display: flex;
    align-items: center;
    margin-bottom: 16px;

    .user__img {
      margin-right: 20px;
      img {
        width: 28px;
        height: 28px;
        border-radius: 50%;
      }
    }

    .user__comment {
      display: flex;
      font-size: 14px;
      strong {
        margin-right: 10px;
      }
    }
  }
`;

export default Post;
