import styled from 'styled-components'

const BlogCard = styled.article`
  max-width: 700px;
  padding: 24px;
  border: 1px solid #d1d5db;
  border-radius: 10px;
  background: white;
  box-shadow: 0 4px 14px rgb(0 0 0 / 8%);
`

const Title = styled.h2`
  margin-top: 0;
  margin-bottom: 18px;
  color: #111827;
`

const BlogUrl = styled.a`
  display: inline-block;
  margin-bottom: 16px;
  color: #2563eb;
  overflow-wrap: anywhere;

  &:hover {
    text-decoration: none;
  }
`

const LikesRow = styled.div`
  display: flex;
  align-items: center;
  gap: 10px;
  margin-bottom: 14px;
`

const Creator = styled.div`
  margin-bottom: 18px;
  color: #4b5563;
`

const LikeButton = styled.button`
  padding: 6px 14px;
  border: none;
  border-radius: 4px;
  background: #2563eb;
  color: white;
  cursor: pointer;

  &:hover {
    background: #1d4ed8;
  }
`

const RemoveButton = styled.button`
  padding: 8px 14px;
  border: none;
  border-radius: 4px;
  background: #dc2626;
  color: white;
  cursor: pointer;

  &:hover {
    background: #b91c1c;
  }
`

const BlogView = ({
  blog,
  loggedUser,
  updateBlog,
  removeBlog
}) => {
  if (!blog) {
    return null
  }

  const canRemove =
    blog.user &&
    loggedUser &&
    blog.user.username === loggedUser.username

  return (
    <BlogCard>
      <Title>
        {blog.title} {blog.author}
      </Title>

      <BlogUrl
        href={blog.url}
        target="_blank"
        rel="noreferrer"
      >
        {blog.url}
      </BlogUrl>

      <LikesRow>
        <span>{blog.likes} likes</span>

        {loggedUser && (
          <LikeButton onClick={() => updateBlog(blog)}>
            like
          </LikeButton>
        )}
      </LikesRow>

      <Creator>
        added by {blog.user?.name}
      </Creator>

      {canRemove && (
        <RemoveButton onClick={() => removeBlog(blog)}>
          remove
        </RemoveButton>
      )}
    </BlogCard>
  )
}

export default BlogView