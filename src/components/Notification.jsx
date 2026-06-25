import styled from 'styled-components'

const Message = styled.div`
  margin-bottom: 20px;
  padding: 14px 18px;
  border: 2px solid ${({ $type }) =>
    $type === 'error' ? '#dc2626' : '#16a34a'};
  border-radius: 6px;
  background: ${({ $type }) =>
    $type === 'error' ? '#fee2e2' : '#dcfce7'};
  color: ${({ $type }) =>
    $type === 'error' ? '#991b1b' : '#166534'};
  font-weight: 600;
`

const Notification = ({ message, type }) => {
  if (message === null) {
    return null
  }

  return (
    <Message
      className={type}
      $type={type}
    >
      {message}
    </Message>
  )
}

export default Notification